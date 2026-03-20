# Breadcrumbs: backend > app > services > authorization resolution
# Purpose: Resolve the current actor context from request identity, directory groups, and role sources.
# Public contract: Exports actor-resolution helpers used by the authorization service.
from __future__ import annotations

from typing import Callable

from fastapi import Request

from ..config import Settings
from ..domain.constants import ROLE_PRIORITY, ROLE_REQUESTER
from ..lib.auth import (
    AUTH_MODE_ANONYMOUS,
    AUTH_MODE_APP,
    ActorContext,
    RoleAssignment,
    RoleScope,
    extract_request_identity,
)


def resolve_actor_context(
    request: Request,
    settings: Settings,
    identity_directory,
    matching_role_assignments: Callable[[str, tuple[str, ...]], list[RoleAssignment]],
    matching_scopes: Callable[[set[str] | None, str, str, str], list[RoleScope]],
) -> ActorContext:
    identity = extract_request_identity(request, settings)
    directory_user = None
    directory_groups: tuple[str, ...] = ()
    role_assignments: list[RoleAssignment] = []
    scopes: list[RoleScope] = []

    if identity.auth_mode != AUTH_MODE_ANONYMOUS:
        directory_user = identity_directory.get_user_by_email(
            identity.actor_email,
            fallback_name=identity.actor_name,
        )
        directory_groups = directory_user.groups if directory_user else ()
        principal_candidates = set(identity.principal_candidates)
        principal_candidates.update(
            group.strip().lower() for group in directory_groups if group.strip()
        )
        role_assignments = matching_role_assignments(identity.actor_email, directory_groups)
        scopes = matching_scopes(
            principal_candidates,
            identity.actor_email,
            identity.actor_name,
            identity.actor_id,
        )

    actor_role, role_scopes, access_granted = _resolve_access_shape(
        _build_effective_scopes(role_assignments, scopes),
        settings,
        identity.auth_mode,
        identity.actor_email,
    )
    return ActorContext(
        actor_id=identity.actor_id,
        actor_name=directory_user.display_name if directory_user else identity.actor_name,
        actor_email=identity.actor_email,
        actor_role=actor_role,
        user_token=identity.user_token,
        auth_mode=identity.auth_mode,
        access_granted=access_granted,
        directory_groups=tuple(directory_groups),
        role_scopes=role_scopes,
    )


def _build_effective_scopes(
    role_assignments: list[RoleAssignment],
    scopes: list[RoleScope],
) -> list[RoleScope]:
    assignment_scopes = [
        RoleScope(
            principal=assignment.principal_identifier,
            role=assignment.role_name,
            lob="*",
            state="*",
            submission_state="*",
            source=f"assignment:{assignment.assignment_type.lower()}",
        )
        for assignment in role_assignments
    ]
    return assignment_scopes + scopes


def _resolve_access_shape(
    effective_scopes: list[RoleScope],
    settings: Settings,
    auth_mode: str,
    actor_email: str,
) -> tuple[str, tuple[RoleScope, ...], bool]:
    if effective_scopes:
        actor_role = max(
            effective_scopes,
            key=lambda scope: ROLE_PRIORITY.get(scope.role, 0),
        ).role
        return actor_role, tuple(effective_scopes), True

    if auth_mode == AUTH_MODE_APP:
        role = settings.system_actor_role
        return (
            role,
            (
                RoleScope(
                    principal=actor_email.lower(),
                    role=role,
                    lob="*",
                    state="*",
                    submission_state="*",
                    source="default-app",
                ),
            ),
            True,
        )
    return ROLE_REQUESTER, tuple(), False
