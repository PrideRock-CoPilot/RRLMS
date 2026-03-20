# Breadcrumbs: backend > app > lib > auth
# Purpose: Provide the auth shared module used across the application.
# Public contract: Re-exports the auth types and helpers used by adjacent features and callers.
from __future__ import annotations

from .auth_identity import (
    AUTH_MODE_ANONYMOUS,
    AUTH_MODE_APP,
    AUTH_MODE_USER,
    extract_request_identity,
)
from .auth_models import ActorContext, RequestIdentity, RoleAssignment, RoleScope
from .auth_scope_parsing import (
    parse_role_scopes_json,
    row_to_role_assignment,
    row_to_role_scope,
)
from .auth_service_locator import get_actor_context
