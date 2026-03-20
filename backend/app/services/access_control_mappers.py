# Breadcrumbs: backend > app > services > access control mappers
# Purpose: Normalize access-control repository rows into API-facing payloads.
# Public contract: Exports row-to-payload helpers used by the access control service.
from __future__ import annotations

from typing import Any


def map_role_assignment(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": row.get("id"),
        "assignmentType": row.get("assignment_type"),
        "principalIdentifier": row.get("principal_identifier"),
        "roleName": row.get("role_name"),
        "effectiveFrom": row.get("effective_from"),
        "effectiveUntil": row.get("effective_until"),
        "reason": row.get("reason") or "",
        "createdBy": row.get("created_by") or "",
        "createdAt": row.get("created_at") or "",
        "isActive": bool(row.get("is_active", 0)),
    }


def map_access_request(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": row.get("id"),
        "requesterEmail": row.get("requester_email"),
        "requesterName": row.get("requester_name"),
        "requestedRole": row.get("requested_role"),
        "businessJustification": row.get("business_justification"),
        "managerEmail": row.get("manager_email"),
        "requestStatus": row.get("request_status"),
        "submittedAt": row.get("submitted_at"),
        "reviewedAt": row.get("reviewed_at"),
        "reviewedBy": row.get("reviewed_by"),
        "reviewerComments": row.get("reviewer_comments") or "",
        "approvedRole": row.get("approved_role"),
    }


def map_user_agreement(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": row.get("id"),
        "agreementType": row.get("agreement_type"),
        "title": row.get("title"),
        "content": row.get("content"),
        "version": row.get("version"),
        "effectiveFrom": row.get("effective_from"),
        "effectiveUntil": row.get("effective_until"),
        "requiresAcceptance": bool(row.get("requires_acceptance", 0)),
        "createdBy": row.get("created_by") or "",
        "createdAt": row.get("created_at") or "",
        "isActive": bool(row.get("is_active", 0)),
    }


def map_directory_user(user: Any) -> dict[str, Any]:
    return {
        "id": user.id,
        "displayName": user.display_name,
        "email": user.email,
        "userName": user.user_name,
        "groups": list(user.groups),
    }


def map_directory_group(group: Any) -> dict[str, Any]:
    return {"id": group.id, "displayName": group.display_name}
