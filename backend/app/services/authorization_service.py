# Breadcrumbs: backend > app > services > authorization service
# Purpose: Coordinate actor resolution, role-data caching, and permission enforcement for backend routes.
# Public contract: Exports AuthorizationService with the stable guard and actor-resolution API used across services.
from __future__ import annotations

from fastapi import HTTPException, Request

from ..config import Settings
from ..domain.constants import ROLE_ADMIN, ROLE_ANALYST, ROLE_MANAGER
from ..lib.auth import ActorContext
from ..lib.identity_directory import IdentityDirectory
from ..repositories.rrlms_repository import RrlmsRepository
from .authorization_access import (
    can_access_export_download,
    can_access_submission,
    can_access_submission_approval,
    can_take_submission_action,
    role_label,
)
from .authorization_cache import AuthorizationCache
from .authorization_resolution import resolve_actor_context
from .authorization_role_data import (
    all_role_assignment_rows,
    load_all_role_scopes,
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

    def invalidate_cache(self) -> None:
        self._cache.invalidate()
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
        if actor.auth_mode == "user":
            return
        raise HTTPException(
            status_code=401,
            detail="Databricks login is required for this route",
        )

    def ensure_access_granted(self, actor: ActorContext) -> None:
        self.ensure_authenticated_user(actor)
        if actor.access_granted:
            return
        raise HTTPException(
            status_code=403,
            detail="RRLMS access has not been granted for this actor",
        )

    def ensure_minimum_role(
        self,
        actor: ActorContext,
        minimum_role: str,
        *,
        detail: str | None = None,
    ) -> None:
        self.ensure_access_granted(actor)
        if actor.has_role(minimum_role):
            return
        raise HTTPException(
            status_code=403,
            detail=detail or f"{role_label(minimum_role)} role is required for this action",
        )

    def ensure_admin(self, actor: ActorContext) -> None:
        self.ensure_minimum_role(
            actor,
            ROLE_ADMIN,
            detail="Admin role is required for this action",
        )

    def ensure_export_access(self, actor: ActorContext) -> None:
        self.ensure_minimum_role(
            actor,
            ROLE_MANAGER,
            detail="Analytics export access is not permitted for this actor",
        )

    def ensure_export_download_access(
        self,
        actor: ActorContext,
        export_job: dict[str, object],
    ) -> None:
        self.ensure_access_granted(actor)
        if can_access_export_download(actor, export_job):
            return
        raise HTTPException(
            status_code=403,
            detail="Export download access is not permitted for this actor",
        )

    def ensure_submission_visible(
        self,
        actor: ActorContext,
        submission: dict[str, object],
        *,
        approval_steps: list[dict[str, object]] | None = None,
        minimum_role: str = ROLE_ANALYST,
    ) -> None:
        if self.can_access_submission(
            actor,
            submission,
            approval_steps=approval_steps,
            minimum_role=minimum_role,
        ):
            return
        raise HTTPException(
            status_code=403,
            detail="Submission access is not permitted for this actor",
        )

    def can_access_submission(
        self,
        actor: ActorContext,
        submission: dict[str, object],
        *,
        approval_steps: list[dict[str, object]] | None = None,
        minimum_role: str = ROLE_ANALYST,
    ) -> bool:
        return can_access_submission(
            actor,
            submission,
            approval_steps=approval_steps,
            minimum_role=minimum_role,
        )

    def ensure_submission_approval_access(
        self,
        actor: ActorContext,
        submission: dict[str, object],
        approval: dict[str, object],
    ) -> None:
        if self.can_access_submission_approval(actor, submission, approval):
            return
        raise HTTPException(status_code=403, detail="Approval access is not permitted for this actor")

    def can_access_submission_approval(
        self,
        actor: ActorContext,
        submission: dict[str, object],
        approval: dict[str, object],
    ) -> bool:
        return can_access_submission_approval(actor, submission, approval)

    def ensure_submission_action_access(
        self,
        actor: ActorContext,
        submission: dict[str, object],
        *,
        minimum_role: str = ROLE_MANAGER,
    ) -> None:
        self.ensure_access_granted(actor)
        if can_take_submission_action(actor, submission, minimum_role=minimum_role):
            return
        raise HTTPException(
            status_code=403,
            detail="Submission action is not permitted for this actor",
        )

    def _matching_scopes(
        self,
        principal_candidates: set[str] | None,
        actor_email: str,
        actor_name: str,
        actor_id: str,
    ):
        return matching_scopes(
            self.repository,
            self.settings,
            self._cache,
            principal_candidates,
            actor_email,
            actor_name,
            actor_id,
        )

    def _all_role_scopes(self):
        return load_all_role_scopes(self.repository, self.settings, self._cache)

    def _matching_role_assignments(
        self,
        actor_email: str,
        directory_groups: tuple[str, ...],
    ):
        return matching_role_assignments(
            self.repository,
            self._cache,
            actor_email,
            directory_groups,
        )

    def _all_role_assignment_rows(self):
        return all_role_assignment_rows(self.repository, self._cache)
