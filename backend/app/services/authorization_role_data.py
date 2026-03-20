# Breadcrumbs: backend > app > services > authorization role data
# Purpose: Load and match authorization scopes and role assignments from configured sources.
# Public contract: Exports role-data helpers used by the authorization service.
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from ..config import Settings
from ..lib.auth import (
    RoleAssignment,
    RoleScope,
    parse_role_scopes_json,
    row_to_role_assignment,
    row_to_role_scope,
)
from .authorization_cache import AuthorizationCache


def load_all_role_scopes(
    repository,
    settings: Settings,
    cache: AuthorizationCache,
) -> list[RoleScope]:
    cached_scopes = cache.get_role_scopes()
    if cached_scopes is not None:
        return list(cached_scopes)

    env_scopes = parse_role_scopes_json(settings.role_scopes_json)
    db_scopes = tuple(
        row_to_role_scope(row)
        for row in repository.list_role_scope_rows()
        if row.get("principal")
    )
    combined_scopes = tuple(env_scopes) + db_scopes
    cache.set_role_scopes(combined_scopes)
    return list(combined_scopes)


def matching_scopes(
    repository,
    settings: Settings,
    cache: AuthorizationCache,
    principal_candidates: set[str] | None,
    actor_email: str,
    actor_name: str,
    actor_id: str,
) -> list[RoleScope]:
    if principal_candidates is None:
        principal_candidates = {
            actor_email.strip().lower(),
            actor_id.strip().lower(),
            actor_name.strip().lower(),
            actor_name.replace(" ", ".").strip().lower(),
            actor_name.replace(" ", "_").strip().lower(),
        }
    return [
        scope
        for scope in load_all_role_scopes(repository, settings, cache)
        if scope.matches_principal(principal_candidates)
    ]


def matching_role_assignments(
    repository,
    cache: AuthorizationCache,
    actor_email: str,
    directory_groups: tuple[str, ...],
) -> list[RoleAssignment]:
    now = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    normalized_email = actor_email.strip().lower()
    normalized_groups = {group.strip().lower() for group in directory_groups if group.strip()}
    matches: list[RoleAssignment] = []
    for row in all_role_assignment_rows(repository, cache):
        effective_from = str(row.get("effective_from") or "")
        effective_until = str(row.get("effective_until") or "")
        if effective_from and effective_from > now:
            continue
        if effective_until and effective_until < now:
            continue

        assignment = row_to_role_assignment(row)
        principal_identifier = assignment.principal_identifier.strip().lower()
        if assignment.assignment_type == "USER" and principal_identifier == normalized_email:
            matches.append(assignment)
        elif assignment.assignment_type == "GROUP" and principal_identifier in normalized_groups:
            matches.append(assignment)
    return matches


def all_role_assignment_rows(
    repository,
    cache: AuthorizationCache,
) -> tuple[dict[str, Any], ...]:
    cached_rows = cache.get_role_assignment_rows()
    if cached_rows is not None:
        return cached_rows

    rows = tuple(repository.list_role_assignment_rows())
    cache.set_role_assignment_rows(rows)
    return rows
