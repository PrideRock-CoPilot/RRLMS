# Breadcrumbs: backend > app > services > access control agreements
# Purpose: Build agreement views for access-control endpoints without embedding mapping logic in the service.
# Public contract: Exports agreement assembly helpers used by the access control service.
from __future__ import annotations

from typing import Any

from .access_control_mappers import map_user_agreement


def build_pending_user_agreements(
    agreement_rows: list[dict[str, Any]],
    acceptance_rows: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    accepted_versions = {
        (row.get("agreement_id"), row.get("agreement_version"))
        for row in acceptance_rows
    }
    pending: list[dict[str, Any]] = []
    for row in agreement_rows:
        if not row.get("requires_acceptance"):
            continue
        if (row.get("id"), row.get("version")) in accepted_versions:
            continue
        pending.append(
            {
                "id": row.get("id"),
                "agreementType": row.get("agreement_type"),
                "title": row.get("title"),
                "content": row.get("content"),
                "version": row.get("version"),
                "effectiveFrom": row.get("effective_from"),
            }
        )
    return pending


def build_user_agreements_for_user(
    agreement_rows: list[dict[str, Any]],
    acceptance_rows: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    accepted_versions: dict[tuple[Any, Any], dict[str, Any]] = {}
    for row in acceptance_rows:
        marker = (row.get("agreement_id"), row.get("agreement_version"))
        accepted_versions.setdefault(marker, row)

    agreements: list[dict[str, Any]] = []
    for row in agreement_rows:
        mapped = map_user_agreement(row)
        accepted_row = accepted_versions.get((row.get("id"), row.get("version")))
        mapped.update(
            {
                "acceptedAt": accepted_row.get("accepted_at") if accepted_row else None,
                "acceptedVersion": accepted_row.get("agreement_version") if accepted_row else None,
                "isCurrentVersionAccepted": accepted_row is not None,
                "isPendingAcceptance": bool(row.get("requires_acceptance", 0)) and accepted_row is None,
            }
        )
        agreements.append(mapped)
    return agreements
