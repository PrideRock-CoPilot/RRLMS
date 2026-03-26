# Breadcrumbs: backend > app > lib > auth
# Purpose: Provide the auth shared module used across the application.
# Public contract: Re-exports the auth types and helpers used by adjacent features and callers.
from __future__ import annotations

from .auth_models import ActorContext, RequestIdentity, RoleAssignment, RoleScope
from .auth_scope_parsing import (
    parse_role_scopes_json,
    row_to_role_assignment,
    row_to_role_scope,
)


AUTH_MODE_USER = "user"
AUTH_MODE_ANONYMOUS = "anonymous"
AUTH_MODE_APP = "app"


def extract_request_identity(request, settings):
    from .auth_identity import extract_request_identity as _extract_request_identity

    return _extract_request_identity(request, settings)


def get_actor_context(request, settings):
    from .auth_service_locator import get_actor_context as _get_actor_context

    return _get_actor_context(request, settings)


__all__ = [
    "AUTH_MODE_ANONYMOUS",
    "AUTH_MODE_APP",
    "AUTH_MODE_USER",
    "ActorContext",
    "RequestIdentity",
    "RoleAssignment",
    "RoleScope",
    "extract_request_identity",
    "get_actor_context",
    "parse_role_scopes_json",
    "row_to_role_assignment",
    "row_to_role_scope",
]
