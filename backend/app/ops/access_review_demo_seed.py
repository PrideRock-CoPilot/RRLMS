"""
Breadcrumbs: backend > app > ops > access review demo seed
Purpose: Provide an explicit operator-only seed that enables an admin reviewer and populates pending access requests for review workflows.
Public contract: Exports seed_access_review_demo for scripts that prepare Databricks-backed access review testing without mixing seed behavior into app startup.
"""
from __future__ import annotations

from dataclasses import dataclass
import re
from typing import Any

from ..sql import table_names as tables


WORKSPACE_ADMIN_CREATED_AT = "2026-03-23T14:00:00Z"
DEMO_PENDING_REQUESTS: tuple[dict[str, str], ...] = (
    {
        "id": "access-demo-evelyn-rivera",
        "requester_email": "evelyn.rivera@rrlms.local",
        "requester_name": "Evelyn Rivera",
        "requested_role": "ANALYST",
        "manager_email": "sarah.johnson@rrlms.local",
        "submitted_at": "2026-03-23T14:10:00Z",
        "business_justification": "Need analyst access to validate state filing configurations and submission readiness during UAT.",
    },
    {
        "id": "access-demo-marcus-reed",
        "requester_email": "marcus.reed@rrlms.local",
        "requester_name": "Marcus Reed",
        "requested_role": "MANAGER",
        "manager_email": "owner-1@rrlms.local",
        "submitted_at": "2026-03-23T14:16:00Z",
        "business_justification": "Need manager access to review overdue submissions, approve escalations, and monitor release testing progress.",
    },
    {
        "id": "access-demo-nina-patel",
        "requester_email": "nina.patel@rrlms.local",
        "requester_name": "Nina Patel",
        "requested_role": "COMPLIANCE",
        "manager_email": "compliance-1@rrlms.local",
        "submitted_at": "2026-03-23T14:21:00Z",
        "business_justification": "Need compliance access to verify evidence retention, policy acknowledgements, and audit readiness before launch.",
    },
)
REQUIRED_TABLES = (
    tables.USERS,
    tables.ROLE_ASSIGNMENTS,
    tables.ACCESS_REQUESTS,
    tables.USER_AGREEMENTS,
    tables.USER_AGREEMENT_ACCEPTANCE,
)


@dataclass(frozen=True)
class AccessReviewDemoSeedSummary:
    admin_email: str
    admin_role_assignment_id: str
    pending_request_ids: tuple[str, ...]
    accepted_agreement_ids: tuple[str, ...]


def seed_access_review_demo(
    repository,
    *,
    workspace_user_email: str,
    workspace_user_name: str | None = None,
    accept_active_agreements: bool = True,
) -> AccessReviewDemoSeedSummary:
    normalized_email = workspace_user_email.strip().lower()
    resolved_name = (workspace_user_name or normalized_email).strip() or normalized_email

    missing_tables = repository.list_missing_tables(REQUIRED_TABLES)
    if missing_tables:
        preview = ", ".join(missing_tables[:5])
        if len(missing_tables) > 5:
            preview = f"{preview}, ..."
        raise RuntimeError(
            "Access review demo seed requires an existing schema. "
            f"Missing tables: {preview}. Run schema bootstrap first."
        )

    repository._upsert(
        tables.USERS,
        build_workspace_admin_user_record(
            workspace_user_email=normalized_email,
            workspace_user_name=resolved_name,
        ),
    )
    admin_assignment = build_workspace_admin_role_assignment_record(normalized_email)
    repository._upsert(tables.ROLE_ASSIGNMENTS, admin_assignment)

    for user_record in build_demo_requester_user_records():
        repository._upsert(tables.USERS, user_record)

    for request_record in build_pending_access_request_records():
        repository._upsert(tables.ACCESS_REQUESTS, request_record)

    accepted_agreement_ids: list[str] = []
    if accept_active_agreements:
        for agreement_row in repository.list_user_agreement_rows():
            if not bool(agreement_row.get("requires_acceptance", 0)):
                continue
            agreement_id = str(agreement_row.get("id") or "").strip()
            agreement_version = str(agreement_row.get("version") or "1.0").strip() or "1.0"
            if not agreement_id:
                continue
            repository._upsert(
                tables.USER_AGREEMENT_ACCEPTANCE,
                build_user_agreement_acceptance_record(
                    workspace_user_email=normalized_email,
                    agreement_id=agreement_id,
                    agreement_version=agreement_version,
                ),
            )
            accepted_agreement_ids.append(agreement_id)

    return AccessReviewDemoSeedSummary(
        admin_email=normalized_email,
        admin_role_assignment_id=str(admin_assignment["id"]),
        pending_request_ids=tuple(
            str(record["id"]) for record in build_pending_access_request_records()
        ),
        accepted_agreement_ids=tuple(accepted_agreement_ids),
    )


def build_workspace_admin_user_record(
    *,
    workspace_user_email: str,
    workspace_user_name: str,
) -> dict[str, object]:
    normalized_email = workspace_user_email.strip().lower()
    return {
        "id": f"user-admin-review-{_sanitize_identifier_component(normalized_email)}",
        "name": workspace_user_name.strip() or normalized_email,
        "email": normalized_email,
        "role": "ADMIN",
        "is_active": 1,
        "created_at": WORKSPACE_ADMIN_CREATED_AT,
        "updated_at": WORKSPACE_ADMIN_CREATED_AT,
    }


def build_workspace_admin_role_assignment_record(
    workspace_user_email: str,
) -> dict[str, object]:
    normalized_email = workspace_user_email.strip().lower()
    return {
        "id": f"assignment-admin-review-{_sanitize_identifier_component(normalized_email)}",
        "assignment_type": "USER",
        "principal_identifier": normalized_email,
        "role_name": "ADMIN",
        "effective_from": WORKSPACE_ADMIN_CREATED_AT,
        "effective_until": None,
        "reason": "Databricks access review demo administrator",
        "is_active": 1,
        "created_at": WORKSPACE_ADMIN_CREATED_AT,
        "updated_at": WORKSPACE_ADMIN_CREATED_AT,
        "created_by": normalized_email,
        "updated_by": normalized_email,
    }


def build_demo_requester_user_records() -> tuple[dict[str, object], ...]:
    return tuple(
        {
            "id": f"user-{_sanitize_identifier_component(request['requester_email'])}",
            "name": request["requester_name"],
            "email": request["requester_email"],
            "role": "REQUESTER",
            "is_active": 1,
            "created_at": request["submitted_at"],
            "updated_at": request["submitted_at"],
        }
        for request in DEMO_PENDING_REQUESTS
    )


def build_pending_access_request_records() -> tuple[dict[str, object], ...]:
    return tuple(
        {
            "id": request["id"],
            "requester_email": request["requester_email"],
            "requester_name": request["requester_name"],
            "requested_role": request["requested_role"],
            "business_justification": request["business_justification"],
            "manager_email": request["manager_email"],
            "request_status": "PENDING",
            "submitted_at": request["submitted_at"],
            "reviewed_at": None,
            "reviewed_by": None,
            "reviewer_comments": None,
            "approved_role": None,
            "is_active": 1,
            "created_at": request["submitted_at"],
            "updated_at": request["submitted_at"],
        }
        for request in DEMO_PENDING_REQUESTS
    )


def build_user_agreement_acceptance_record(
    *,
    workspace_user_email: str,
    agreement_id: str,
    agreement_version: str,
) -> dict[str, object]:
    normalized_email = workspace_user_email.strip().lower()
    return {
        "id": (
            "accept-admin-review-"
            f"{_sanitize_identifier_component(normalized_email)}-"
            f"{_sanitize_identifier_component(agreement_id)}"
        ),
        "user_email": normalized_email,
        "agreement_id": agreement_id,
        "agreement_version": agreement_version,
        "accepted_at": WORKSPACE_ADMIN_CREATED_AT,
        "ip_address": None,
        "user_agent": "access-review-demo-seed",
        "is_active": 1,
        "created_at": WORKSPACE_ADMIN_CREATED_AT,
    }


def _sanitize_identifier_component(value: str) -> str:
    normalized = re.sub(r"[^a-z0-9]+", "-", value.strip().lower())
    collapsed = re.sub(r"-{2,}", "-", normalized).strip("-")
    return collapsed or "unknown"


__all__ = [
    "AccessReviewDemoSeedSummary",
    "DEMO_PENDING_REQUESTS",
    "REQUIRED_TABLES",
    "build_demo_requester_user_records",
    "build_pending_access_request_records",
    "build_user_agreement_acceptance_record",
    "build_workspace_admin_role_assignment_record",
    "build_workspace_admin_user_record",
    "seed_access_review_demo",
]
