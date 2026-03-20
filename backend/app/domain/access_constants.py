# Breadcrumbs: backend > app > domain > access_constants
# Purpose: Define access assignment, request, and agreement constants for access control workflows.
# Public contract: Exports the access-domain constant values consumed by services and repositories.

from __future__ import annotations

from typing import Final


ASSIGNMENT_TYPE_USER: Final = "USER"
ASSIGNMENT_TYPE_GROUP: Final = "GROUP"

ASSIGNMENT_TYPES: Final[tuple[str, ...]] = (
    ASSIGNMENT_TYPE_USER,
    ASSIGNMENT_TYPE_GROUP,
)

ACCESS_REQUEST_PENDING: Final = "PENDING"
ACCESS_REQUEST_APPROVED: Final = "APPROVED"
ACCESS_REQUEST_DENIED: Final = "DENIED"
ACCESS_REQUEST_CANCELLED: Final = "CANCELLED"

ACCESS_REQUEST_STATUSES: Final[tuple[str, ...]] = (
    ACCESS_REQUEST_PENDING,
    ACCESS_REQUEST_APPROVED,
    ACCESS_REQUEST_DENIED,
    ACCESS_REQUEST_CANCELLED,
)

USER_AGREEMENT_TERMS_OF_SERVICE: Final = "TERMS_OF_SERVICE"
USER_AGREEMENT_PRIVACY_POLICY: Final = "PRIVACY_POLICY"
USER_AGREEMENT_ACCEPTABLE_USE: Final = "ACCEPTABLE_USE"
USER_AGREEMENT_CUSTOM: Final = "CUSTOM"

USER_AGREEMENT_TYPES: Final[tuple[str, ...]] = (
    USER_AGREEMENT_TERMS_OF_SERVICE,
    USER_AGREEMENT_PRIVACY_POLICY,
    USER_AGREEMENT_ACCEPTABLE_USE,
    USER_AGREEMENT_CUSTOM,
)
