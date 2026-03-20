# Breadcrumbs: backend > app > lib > auth scope parsing
# Purpose: Normalize role scopes and role assignments from config and repository rows.
# Public contract: Exports auth row mappers and JSON parsing helpers used by authorization services.
from __future__ import annotations

from functools import lru_cache
import json
from typing import Any

from ..domain.constants import ROLE_ANALYST, ROLE_NAMES
from .auth_models import RoleAssignment, RoleScope


# Section: normalization helpers

def parse_role_scopes_json(payload: str | None) -> list[RoleScope]:
    if not payload:
        return []
    return list(_parse_role_scopes_json_cached(payload))


def row_to_role_scope(row: dict[str, Any]) -> RoleScope:
    return RoleScope(
        principal=str(row.get("principal", "")).strip(),
        role=_normalize_role(_string_or_none(row.get("role"))),
        lob=_normalize_optional(_string_or_none(row.get("lob"))),
        state=_normalize_optional(_string_or_none(row.get("state"))),
        submission_state=_normalize_optional(_string_or_none(row.get("submission_state"))),
        source="database",
    )


def row_to_role_assignment(row: dict[str, Any]) -> RoleAssignment:
    return RoleAssignment(
        principal_identifier=str(row.get("principal_identifier", "")).strip(),
        role_name=_normalize_role(_string_or_none(row.get("role_name"))),
        assignment_type=str(row.get("assignment_type", "USER")).strip().upper(),
        source="database",
    )


@lru_cache(maxsize=8)
def _parse_role_scopes_json_cached(payload: str) -> tuple[RoleScope, ...]:
    try:
        raw_value = json.loads(payload)
    except json.JSONDecodeError:
        return tuple()

    if not isinstance(raw_value, list):
        return tuple()

    scopes: list[RoleScope] = []
    for item in raw_value:
        if not isinstance(item, dict):
            continue
        principal = str(item.get("principal", "")).strip()
        if not principal:
            continue
        scopes.append(
            RoleScope(
                principal=principal,
                role=_normalize_role(str(item.get("role", ROLE_ANALYST))),
                lob=_normalize_optional(_string_or_none(item.get("lob"))),
                state=_normalize_optional(_string_or_none(item.get("state"))),
                submission_state=_normalize_optional(
                    _string_or_none(item.get("submission_state"))
                ),
                source="env",
            )
        )
    return tuple(scopes)


def _normalize_role(value: str | None, fallback: str = ROLE_ANALYST) -> str:
    if not value:
        return fallback
    normalized = value.strip().upper()
    return normalized if normalized in ROLE_NAMES else fallback


def _normalize_optional(value: str | None) -> str | None:
    if value is None:
        return None
    stripped = value.strip()
    return stripped or None


def _string_or_none(value: Any) -> str | None:
    if value is None:
        return None
    text = str(value).strip()
    return text or None
