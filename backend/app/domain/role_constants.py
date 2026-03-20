# Breadcrumbs: backend > app > domain > role_constants
# Purpose: Define role names and priority ordering used across authorization and routing.
# Public contract: Exports the role constants and ordering maps consumed by backend domain logic.

from __future__ import annotations

from typing import Final


ROLE_ANALYST: Final = "ANALYST"
ROLE_MANAGER: Final = "MANAGER"
ROLE_BUSINESS_OWNER: Final = "BUSINESS_OWNER"
ROLE_COMPLIANCE: Final = "COMPLIANCE"
ROLE_ADMIN: Final = "ADMIN"
ROLE_REQUESTER: Final = "REQUESTER"

ROLE_NAMES: Final[tuple[str, ...]] = (
    ROLE_REQUESTER,
    ROLE_ANALYST,
    ROLE_MANAGER,
    ROLE_BUSINESS_OWNER,
    ROLE_COMPLIANCE,
    ROLE_ADMIN,
)

ROLE_PRIORITY: Final[dict[str, int]] = {
    ROLE_REQUESTER: 0,
    ROLE_ANALYST: 10,
    ROLE_MANAGER: 20,
    ROLE_BUSINESS_OWNER: 30,
    ROLE_COMPLIANCE: 40,
    ROLE_ADMIN: 50,
}
