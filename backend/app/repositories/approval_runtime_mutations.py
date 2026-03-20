# Breadcrumbs: backend > app > repositories > approval runtime mutations
# Purpose: Own approval-runtime write helpers for policies, groups, assignments, actions, review links, and delivery attempts.
# Public contract: Exports approval-runtime mutation helpers used by repository and service entrypoints.
from __future__ import annotations

from typing import Any
from uuid import uuid4

from ..lib.auth import ActorContext
from ..sql import table_names as tables
from .base import utc_now_iso


# Section: approval-runtime writes

def save_approval_policy(
    repository,
    payload: dict[str, Any],
    actor: ActorContext,
    *,
    policy_id: str | None = None,
) -> dict[str, Any]:
    now = utc_now_iso()
    current_id = policy_id or payload.get("id") or f"policy-{uuid4().hex[:8]}"
    existing = repository._fetch_one_sql(
        "shared/select_existing_id.sql",
        [current_id],
        user_token=actor.user_token,
        table=repository.qualify(tables.APPROVAL_POLICY_DEFINITIONS),
    )
    record = {
        "id": current_id,
        "code": payload.get("code") or current_id.upper(),
        "name": payload.get("name") or "Approval Policy",
        "description": payload.get("description") or "",
        "approval_mode": payload.get("approval_mode") or "SEQUENTIAL",
        "any_activation_strategy": payload.get("any_activation_strategy") or "ALL_AT_ONCE",
        "minimum_approvals": int(payload.get("minimum_approvals") or 1),
        "reminder_delay_days": int(payload.get("reminder_delay_days") or 0),
        "reminder_interval_days": int(payload.get("reminder_interval_days") or 0),
        "escalation_delay_days": int(payload.get("escalation_delay_days") or 0),
        "escalation_targets_json": payload.get("escalation_targets_json") or [],
        "default_delegate_targets_json": payload.get("default_delegate_targets_json") or [],
        "is_active": 1 if payload.get("is_active", True) else 0,
        "created_at": existing.get("created_at") if existing else now,
        "created_by": existing.get("created_by") if existing else actor.actor_name,
        "updated_at": now,
        "updated_by": actor.actor_name,
    }
    repository._upsert(
        tables.APPROVAL_POLICY_DEFINITIONS,
        record,
        user_token=actor.user_token,
    )
    repository._create_audit_event(
        "approval_policy",
        current_id,
        "UPDATE" if existing else "CREATE",
        actor,
        changes=record,
    )
    return record


def save_approval_group(
    repository,
    record: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any]:
    now = utc_now_iso()
    current = {
        **record,
        "created_at": record.get("created_at") or now,
        "created_by": record.get("created_by") or actor.actor_name,
        "updated_at": now,
        "updated_by": actor.actor_name,
        "is_active": int(record.get("is_active", 1)),
    }
    repository._upsert(
        tables.SUBMISSION_APPROVAL_GROUPS,
        current,
        user_token=actor.user_token,
    )
    return current


def save_approval_assignment(
    repository,
    record: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any]:
    now = utc_now_iso()
    current = {
        **record,
        "created_at": record.get("created_at") or now,
        "created_by": record.get("created_by") or actor.actor_name,
        "updated_at": now,
        "updated_by": actor.actor_name,
        "is_active": int(record.get("is_active", 1)),
    }
    repository._upsert(
        tables.SUBMISSION_APPROVAL_ASSIGNMENTS,
        current,
        user_token=actor.user_token,
    )
    return current


def add_approval_action(
    repository,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any]:
    record = {
        "id": payload.get("id") or f"apact-{uuid4().hex[:10]}",
        "submission_id": payload.get("submission_id", ""),
        "group_id": payload.get("group_id", ""),
        "assignment_id": payload.get("assignment_id", ""),
        "action_type": payload.get("action_type", ""),
        "actor_id": actor.actor_id,
        "actor_name": actor.actor_name,
        "actor_email": actor.actor_email,
        "actor_role": actor.actor_role,
        "comments": payload.get("comments") or "",
        "metadata_json": payload.get("metadata_json") or {},
        "created_at": payload.get("created_at") or utc_now_iso(),
        "is_active": 1,
    }
    repository._insert(
        tables.SUBMISSION_APPROVAL_ACTIONS,
        record,
        user_token=actor.user_token,
    )
    return record


def save_review_link_token(
    repository,
    record: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any]:
    current = {
        "id": record.get("id") or f"rvw-{uuid4().hex[:10]}",
        "approval_assignment_id": record.get("approval_assignment_id", ""),
        "token_hash": record.get("token_hash", ""),
        "expires_at": record.get("expires_at", ""),
        "revoked_at": record.get("revoked_at"),
        "consumed_at": record.get("consumed_at"),
        "last_validated_at": record.get("last_validated_at"),
        "validation_failure_count": int(record.get("validation_failure_count") or 0),
        "created_at": record.get("created_at") or utc_now_iso(),
        "created_by": record.get("created_by") or actor.actor_name,
        "context_path": record.get("context_path") or "/",
        "is_active": int(record.get("is_active", 1)),
    }
    repository._upsert(
        tables.REVIEW_LINK_TOKENS,
        current,
        user_token=actor.user_token,
    )
    return current


def save_notification_delivery_attempt(
    repository,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any]:
    record = {
        "id": payload.get("id") or f"dlv-{uuid4().hex[:10]}",
        "notification_event_id": payload.get("notification_event_id", ""),
        "provider": payload.get("provider", "log"),
        "channel": payload.get("channel", "EMAIL"),
        "status": payload.get("status", "QUEUED"),
        "attempt_number": int(payload.get("attempt_number") or 1),
        "provider_message_id": payload.get("provider_message_id"),
        "error_message": payload.get("error_message"),
        "created_at": payload.get("created_at") or utc_now_iso(),
        "completed_at": payload.get("completed_at"),
        "is_active": 1,
    }
    repository._upsert(
        tables.NOTIFICATION_DELIVERY_ATTEMPTS,
        record,
        user_token=actor.user_token,
    )
    return record


__all__ = [
    "add_approval_action",
    "save_approval_assignment",
    "save_approval_group",
    "save_approval_policy",
    "save_notification_delivery_attempt",
    "save_review_link_token",
]
