# Breadcrumbs: backend > app > services > authorization service
# Purpose: Coordinate actor resolution, role-data caching, and permission enforcement for backend routes.
# Public contract: Exports AuthorizationService with the stable guard and actor-resolution API used across services.
from __future__ import annotations

from fastapi import Request

from ..config import Settings
from ..domain.constants import ROLE_ANALYST, ROLE_MANAGER
from ..lib.auth import ActorContext
from ..lib.config_cache import ConfigDataCache
from ..lib.identity_directory import IdentityDirectory
from ..repositories.rrlms_repository import RrlmsRepository
from .authorization_access import (
    can_access_submission,
    can_access_submission_approval,
    can_override_submission_approval,
    submission_approval_action_mode,
)
from .authorization_cache import AuthorizationCache
from .authorization_config import load_approval_override_roles
from .authorization_guards import (
    ensure_access_granted,
    ensure_admin,
    ensure_authenticated_user,
    ensure_export_access,
    ensure_export_download_access,
    ensure_minimum_role,
    ensure_submission_action_access,
    ensure_submission_approval_access,
    ensure_submission_visible,
)
from .authorization_resolution import resolve_actor_context
from .authorization_role_data import (
    matching_role_assignments,
    matching_scopes,
)


# Section: authorization coordination

class AuthorizationService:
    def __init__(
        self,
        repository: RrlmsRepository,
        settings: Settings,
        identity_directory: IdentityDirectory,
    ):
        self.repository = repository
        self.settings = settings
        self.identity_directory = identity_directory
        self._cache = AuthorizationCache(settings.authorization_cache_ttl_seconds)
        self._config_cache = ConfigDataCache(settings.config_cache_ttl_seconds)

    def invalidate_cache(self) -> None:
        self._cache.invalidate()
        self._config_cache.invalidate()
        self.identity_directory.invalidate_cache()

    def resolve_actor(self, request: Request) -> ActorContext:
        return resolve_actor_context(
            request,
            self.settings,
            self.identity_directory,
            self._matching_role_assignments,
            self._matching_scopes,
        )

    def ensure_authenticated_user(self, actor: ActorContext) -> None:
        ensure_authenticated_user(actor)

    def ensure_access_granted(self, actor: ActorContext) -> None:
        ensure_access_granted(actor)

    def ensure_minimum_role(
        self,
        actor: ActorContext,
        minimum_role: str,
        *,
        detail: str | None = None,
    ) -> None:
        ensure_minimum_role(actor, minimum_role, detail=detail)

    def ensure_admin(self, actor: ActorContext) -> None:
        ensure_admin(actor)

    def ensure_export_access(self, actor: ActorContext) -> None:
        ensure_export_access(actor)

    def ensure_export_download_access(
        self,
        actor: ActorContext,
        export_job: dict[str, object],
    ) -> None:
        ensure_export_download_access(actor, export_job)

    def ensure_submission_visible(
        self,
        actor: ActorContext,
        submission: dict[str, object],
        *,
        approval_assignments: list[dict[str, object]] | None = None,
        minimum_role: str = ROLE_ANALYST,
    ) -> None:
        ensure_submission_visible(
            actor,
            submission,
            approval_assignments=approval_assignments,
            minimum_role=minimum_role,
        )

    def can_access_submission(
        self,
        actor: ActorContext,
        submission: dict[str, object],
        *,
        approval_assignments: list[dict[str, object]] | None = None,
        minimum_role: str = ROLE_ANALYST,
    ) -> bool:
        return can_access_submission(
            actor,
            submission,
            approval_assignments=approval_assignments,
            minimum_role=minimum_role,
        )

    def ensure_submission_approval_access(
        self,
        actor: ActorContext,
        submission: dict[str, object],
        approval_assignment: dict[str, object],
    ) -> None:
        ensure_submission_approval_access(
            actor,
            submission,
            approval_assignment,
            override_roles=self.approval_override_roles(user_token=actor.user_token),
        )

    def can_access_submission_approval(
        self,
        actor: ActorContext,
        submission: dict[str, object],
        approval_assignment: dict[str, object],
    ) -> bool:
        return can_access_submission_approval(
            actor,
            submission,
            approval_assignment,
            override_roles=self.approval_override_roles(user_token=actor.user_token),
        )

    def approval_override_roles(
        self,
        *,
        user_token: str | None = None,
    ) -> tuple[str, ...]:
        return self._config_cache.get_or_load(
            "approval_override_roles",
            lambda: load_approval_override_roles(self.repository, user_token=user_token),
        )

    def can_override_submission_approval(self, actor: ActorContext) -> bool:
        return can_override_submission_approval(
            actor,
            override_roles=self.approval_override_roles(user_token=actor.user_token),
        )

    def submission_approval_action_mode(
        self,
        actor: ActorContext,
        submission: dict[str, object],
        approval_assignment: dict[str, object],
    ) -> str:
        return submission_approval_action_mode(
            actor,
            submission,
            approval_assignment,
            override_roles=self.approval_override_roles(user_token=actor.user_token),
        )

    def ensure_submission_action_access(
        self,
        actor: ActorContext,
        submission: dict[str, object],
        *,
        minimum_role: str = ROLE_MANAGER,
    ) -> None:
        ensure_submission_action_access(actor, submission, minimum_role=minimum_role)

    def _matching_scopes(
        self,
        principal_candidates: set[str] | None,
        actor_email: str,
        actor_name: str,
        actor_id: str,
    ):
        return matching_scopes(self.repository, self.settings, self._cache, principal_candidates, actor_email, actor_name, actor_id)

    def _matching_role_assignments(
        self,
        actor_email: str,
        directory_groups: tuple[str, ...],
    ):
        return matching_role_assignments(self.repository, self._cache, actor_email, directory_groups)
