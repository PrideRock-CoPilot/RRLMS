from __future__ import annotations

from dataclasses import dataclass, field
from functools import lru_cache
import json
from typing import Any

from fastapi import Request

from ..config import Settings
from ..domain.constants import ROLE_ANALYST, ROLE_NAMES, ROLE_PRIORITY


USER_TOKEN_HEADER = "x-forwarded-access-token"
AUTH_MODE_USER = "user"
AUTH_MODE_ANONYMOUS = "anonymous"
AUTH_MODE_APP = "app"
USER_NAME_HEADERS = (
    "x-forwarded-preferred-username",
    "x-forwarded-user",
    "x-forwarded-email",
)
USER_EMAIL_HEADERS = (
    "x-forwarded-email",
    "x-forwarded-user",
    "x-forwarded-preferred-username",
)


def _first_header(request: Request, header_names: tuple[str, ...]) -> str | None:
    for header_name in header_names:
        value = request.headers.get(header_name)
        if value:
            return value.strip()
    return None


def _normalize_role(value: str | None, fallback: str = ROLE_ANALYST) -> str:
    if not value:
        return fallback
    normalized = value.strip().upper()
    return normalized if normalized in ROLE_NAMES else fallback


def _normalize_optional(value: str | None) -> str | None:
    if value is None:
        return None
    stripped = value.strip()
    return stripped or None


@dataclass(frozen=True)
class RoleScope:
    principal: str
    role: str
    lob: str | None = None
    state: str | None = None
    submission_state: str | None = None
    source: str = "config"

    def matches_principal(self, principal_candidates: set[str]) -> bool:
        return self.principal.strip().lower() in principal_candidates

    def allows(
        self,
        *,
        lob: str | None = None,
        state: str | None = None,
        submission_state: str | None = None,
    ) -> bool:
        return (
            self._matches_value(self.lob, lob)
            and self._matches_value(self.state, state)
            and self._matches_value(self.submission_state, submission_state)
        )

    @staticmethod
    def _matches_value(configured: str | None, actual: str | None) -> bool:
        if configured in (None, "", "*", "-", "ALL"):
            return True
        if actual is None:
            return False
        return configured.strip().lower() == actual.strip().lower()


@dataclass(frozen=True)
class RequestIdentity:
    actor_id: str
    actor_name: str
    actor_email: str
    user_token: str | None
    auth_mode: str

    @property
    def principal_candidates(self) -> set[str]:
        candidates = {
            self.actor_id.strip().lower(),
            self.actor_email.strip().lower(),
            self.actor_name.strip().lower(),
        }
        candidates.add(self.actor_name.replace(" ", ".").strip().lower())
        candidates.add(self.actor_name.replace(" ", "_").strip().lower())
        return {candidate for candidate in candidates if candidate}


@dataclass(frozen=True)
class RoleAssignment:
    principal_identifier: str
    role_name: str
    assignment_type: str
    source: str = "database"


@dataclass(frozen=True)
class ActorContext:
    actor_id: str
    actor_name: str
    actor_email: str
    actor_role: str
    user_token: str | None
    auth_mode: str
    access_granted: bool
    directory_groups: tuple[str, ...] = field(default_factory=tuple)
    role_scopes: tuple[RoleScope, ...] = field(default_factory=tuple)

    @property
    def principal_candidates(self) -> set[str]:
        candidates = {
            self.actor_id.strip().lower(),
            self.actor_email.strip().lower(),
            self.actor_name.strip().lower(),
        }
        candidates.add(self.actor_name.replace(" ", ".").strip().lower())
        candidates.add(self.actor_name.replace(" ", "_").strip().lower())
        for group_name in self.directory_groups:
            candidates.add(group_name.strip().lower())
        return {candidate for candidate in candidates if candidate}

    def has_role(self, role: str) -> bool:
        return ROLE_PRIORITY.get(self.actor_role, 0) >= ROLE_PRIORITY.get(role, 0)

    def allows(
        self,
        *,
        lob: str | None = None,
        state: str | None = None,
        submission_state: str | None = None,
        minimum_role: str = ROLE_ANALYST,
    ) -> bool:
        if self.has_role("ADMIN"):
            return True
        if not self.has_role(minimum_role):
            return False
        if not self.role_scopes:
            return self.access_granted
        return any(
            scope.allows(lob=lob, state=state, submission_state=submission_state)
            for scope in self.role_scopes
        )


def extract_request_identity(request: Request, settings: Settings) -> RequestIdentity:
    use_local_fake_user = (
        settings.data_backend == "sqlite"
        and settings.local_dev_auth_mode == "fake-user"
    )
    use_local_system_actor = (
        settings.data_backend == "sqlite"
        and settings.local_dev_auth_mode == "bypass"
    )

    if use_local_system_actor and not settings.use_databricks_user_auth:
        return RequestIdentity(
            actor_id=settings.system_actor_email.lower(),
            actor_name=settings.system_actor_name,
            actor_email=settings.system_actor_email,
            user_token=None,
            auth_mode=AUTH_MODE_APP,
        )

    user_token = None
    if settings.use_databricks_user_auth:
        forwarded_token = request.headers.get(USER_TOKEN_HEADER)
        if forwarded_token:
            user_token = forwarded_token.strip()
        elif use_local_fake_user:
            user_token = settings.local_dev_user_token.strip() or None

    actor_email = _first_header(request, USER_EMAIL_HEADERS)
    if not actor_email and use_local_fake_user:
        actor_email = settings.local_dev_user_email

    actor_name = _first_header(request, USER_NAME_HEADERS)
    if not actor_name and use_local_fake_user:
        actor_name = settings.local_dev_user_name
    if not actor_name:
        if actor_email:
            actor_name = actor_email.split("@")[0].replace(".", " ").replace("_", " ").title()
        else:
            actor_name = "Databricks User"

    has_user_context = bool(user_token and actor_email)
    if not has_user_context:
        return RequestIdentity(
            actor_id="",
            actor_name=actor_name,
            actor_email=actor_email or "",
            user_token=None,
            auth_mode=AUTH_MODE_ANONYMOUS,
        )

    return RequestIdentity(
        actor_id=actor_email.lower(),
        actor_name=actor_name,
        actor_email=actor_email,
        user_token=user_token,
        auth_mode=AUTH_MODE_USER,
    )


def parse_role_scopes_json(payload: str | None) -> list[RoleScope]:
    if not payload:
        return []

    try:
        raw_value = json.loads(payload)
    except json.JSONDecodeError:
        return []

    if not isinstance(raw_value, list):
        return []

    scopes: list[RoleScope] = []
    for item in raw_value:
        if not isinstance(item, dict):
            continue
        principal = str(item.get("principal", "")).strip()
        if not principal:
            continue
        scopes.append(
            RoleScope(
                principal=principal,
                role=_normalize_role(str(item.get("role", ROLE_ANALYST))),
                lob=_normalize_optional(_string_or_none(item.get("lob"))),
                state=_normalize_optional(_string_or_none(item.get("state"))),
                submission_state=_normalize_optional(
                    _string_or_none(item.get("submission_state"))
                ),
                source="env",
            )
        )
    return scopes


def row_to_role_scope(row: dict[str, Any]) -> RoleScope:
    return RoleScope(
        principal=str(row.get("principal", "")).strip(),
        role=_normalize_role(_string_or_none(row.get("role"))),
        lob=_normalize_optional(_string_or_none(row.get("lob"))),
        state=_normalize_optional(_string_or_none(row.get("state"))),
        submission_state=_normalize_optional(_string_or_none(row.get("submission_state"))),
        source="database",
    )


def row_to_role_assignment(row: dict[str, Any]) -> RoleAssignment:
    return RoleAssignment(
        principal_identifier=str(row.get("principal_identifier", "")).strip(),
        role_name=_normalize_role(_string_or_none(row.get("role_name"))),
        assignment_type=str(row.get("assignment_type", "USER")).strip().upper(),
        source="database",
    )


def _string_or_none(value: Any) -> str | None:
    if value is None:
        return None
    text = str(value).strip()
    return text or None


@lru_cache(maxsize=1)
def _get_authorization_service(settings: Settings):
    from ..lib.identity_directory import IdentityDirectory
    from ..repositories.rrlms_repository import RrlmsRepository
    from ..services.authorization_service import AuthorizationService

    return AuthorizationService(
        RrlmsRepository(settings),
        settings,
        IdentityDirectory(settings),
    )


def get_actor_context(request: Request, settings: Settings) -> ActorContext:
    return _get_authorization_service(settings).resolve_actor(request)
