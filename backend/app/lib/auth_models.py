# Breadcrumbs: backend > app > lib > auth models
# Purpose: Define the core authorization dataclasses shared across backend layers.
# Public contract: Exports the auth model types used by services, repositories, and routes.
from __future__ import annotations

from dataclasses import dataclass, field

from ..domain.constants import ROLE_ANALYST, ROLE_PRIORITY


# Section: auth scope models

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
class RoleAssignment:
    principal_identifier: str
    role_name: str
    assignment_type: str
    source: str = "database"


# Section: request actor models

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
