# Breadcrumbs: backend > app > services > authorization config
# Purpose: Load authorization-specific configuration values outside the main authorization service coordinator.
# Public contract: Exports authorization config loaders used by AuthorizationService and related services.
from __future__ import annotations

from ..domain.constants import APPROVAL_OVERRIDE_ROLE_CONFIG_TYPE, ROLE_ADMIN
from ..repositories.rrlms_repository import RrlmsRepository


# Section: authorization configuration loaders

def load_approval_override_roles(
    repository: RrlmsRepository,
    *,
    user_token: str | None = None,
) -> tuple[str, ...]:
    rows = repository.list_config_value_rows(
        APPROVAL_OVERRIDE_ROLE_CONFIG_TYPE,
        user_token=user_token,
    )
    configured_roles = tuple(
        dict.fromkeys(
            str(row.get("display_value") or row.get("value_key") or "").strip().upper()
            for row in rows
            if str(row.get("display_value") or row.get("value_key") or "").strip()
        )
    )
    return configured_roles or (ROLE_ADMIN,)
