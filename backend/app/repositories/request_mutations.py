# Breadcrumbs: backend > app > repositories > request mutations
# Purpose: Own request-intake and correspondence write helpers for the repository layer.
# Public contract: Exports request mutation helpers used by the requests repository facade.
from __future__ import annotations

import re
from typing import Any
from uuid import uuid4

from ..lib.auth import ActorContext
from ..sql import table_names as tables
from .base import utc_now_iso


_ADHOC_ACTION_STATUS_MAP = {
    "TRIAGE": "TRIAGED",
    "START_REVIEW": "IN_REVIEW",
    "START_WORK": "IN_PROGRESS",
    "ANSWER": "ANSWERED",
    "FULFILL": "FULFILLED",
    "ROUTE_ELSEWHERE": "ROUTED_ELSEWHERE",
    "CLOSE": "CLOSED",
    "REOPEN": "NEW",
}

_REPORT_CHANGE_ACTION_STATUS_MAP = {
    "START_REVIEW": "UNDER_REVIEW",
    "APPROVE": "APPROVED",
    "BEGIN_IMPLEMENTATION": "IMPLEMENTING",
    "MARK_IMPLEMENTED": "IMPLEMENTED",
    "DENY": "DENIED",
    "CLOSE": "CLOSED",
    "REOPEN": "NEW",
}


def create_adhoc_request(
    repository,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any]:
    now = utc_now_iso()
    record = {
        "id": payload.get("id") or f"adhoc-{uuid4().hex[:12]}",
        "business_id": payload.get("business_id") or _next_business_id(repository, tables.ADHOC_REQUESTS, "ADHOC"),
        "request_type": payload.get("request_type") or "QUESTION",
        "source": payload.get("source") or "",
        "origin_channel": payload.get("origin_channel") or "",
        "requester_name": payload.get("requester_name") or actor.actor_name,
        "requester_email": payload.get("requester_email") or actor.actor_email,
        "state_contact_name": payload.get("state_contact_name"),
        "state_contact_email": payload.get("state_contact_email"),
        "related_report_id": payload.get("related_report_id"),
        "related_report_name": payload.get("related_report_name"),
        "impacted_staff_json": payload.get("impacted_staff") or payload.get("impacted_staff_json") or [],
        "due_date": payload.get("due_date"),
        "request_detail": payload.get("request_detail") or "",
        "status": payload.get("status") or "NEW",
        "resolution_summary": payload.get("resolution_summary") or "",
        "submit_elsewhere": 1 if payload.get("submit_elsewhere") else 0,
        "owner_name": payload.get("owner_name") or actor.actor_name,
        "created_at": now,
        "created_by": actor.actor_name,
        "updated_at": now,
        "updated_by": actor.actor_name,
        "closed_at": payload.get("closed_at"),
        "is_active": 1,
    }
    repository._insert(tables.ADHOC_REQUESTS, record, user_token=actor.user_token)
    repository._create_audit_event("adhoc_request", record["id"], "CREATE", actor, changes=record)
    return record


def apply_adhoc_request_action(
    repository,
    request_id: str,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any] | None:
    current = repository.get_adhoc_request(request_id, user_token=actor.user_token)
    if current is None:
        return None
    action = str(payload.get("action") or "").strip().upper()
    status = _ADHOC_ACTION_STATUS_MAP.get(action)
    if status:
        current["status"] = status
    if payload.get("owner_name") is not None:
        current["owner_name"] = payload.get("owner_name")
    if payload.get("due_date") is not None:
        current["due_date"] = payload.get("due_date")
    if payload.get("resolution_summary") is not None:
        current["resolution_summary"] = payload.get("resolution_summary") or ""
    if payload.get("submit_elsewhere") is not None:
        current["submit_elsewhere"] = 1 if payload.get("submit_elsewhere") else 0
    current["updated_at"] = utc_now_iso()
    current["updated_by"] = actor.actor_name
    current["closed_at"] = utc_now_iso() if current.get("status") == "CLOSED" else None
    repository._update(tables.ADHOC_REQUESTS, current, user_token=actor.user_token)
    repository._create_audit_event(
        "adhoc_request",
        request_id,
        f"ACTION_{action}" if action else "UPDATE",
        actor,
        changes=payload,
    )
    return repository.get_adhoc_request(request_id, user_token=actor.user_token)


def create_report_change_request(
    repository,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any]:
    now = utc_now_iso()
    record = {
        "id": payload.get("id") or f"rcr-{uuid4().hex[:12]}",
        "business_id": payload.get("business_id") or _next_business_id(repository, tables.REPORT_CHANGE_REQUESTS, "RCR"),
        "request_kind": payload.get("request_kind") or "NEW_REPORT",
        "source": payload.get("source") or "",
        "origin_channel": payload.get("origin_channel") or "",
        "requester_name": payload.get("requester_name") or actor.actor_name,
        "requester_email": payload.get("requester_email") or actor.actor_email,
        "state_contact_name": payload.get("state_contact_name"),
        "state_contact_email": payload.get("state_contact_email"),
        "target_report_id": payload.get("target_report_id"),
        "target_report_name": payload.get("target_report_name"),
        "due_date": payload.get("due_date"),
        "requested_changes_summary": payload.get("requested_changes_summary") or "",
        "status": payload.get("status") or "NEW",
        "implementation_outcome": payload.get("implementation_outcome") or "",
        "implemented_report_id": payload.get("implemented_report_id"),
        "owner_name": payload.get("owner_name") or actor.actor_name,
        "created_at": now,
        "created_by": actor.actor_name,
        "updated_at": now,
        "updated_by": actor.actor_name,
        "closed_at": payload.get("closed_at"),
        "is_active": 1,
    }
    repository._insert(tables.REPORT_CHANGE_REQUESTS, record, user_token=actor.user_token)
    repository._create_audit_event("report_change_request", record["id"], "CREATE", actor, changes=record)
    return record


def apply_report_change_request_action(
    repository,
    request_id: str,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any] | None:
    current = repository.get_report_change_request(request_id, user_token=actor.user_token)
    if current is None:
        return None
    action = str(payload.get("action") or "").strip().upper()
    status = _REPORT_CHANGE_ACTION_STATUS_MAP.get(action)
    if status:
        current["status"] = status
    if payload.get("owner_name") is not None:
        current["owner_name"] = payload.get("owner_name")
    if payload.get("due_date") is not None:
        current["due_date"] = payload.get("due_date")
    if payload.get("implementation_outcome") is not None:
        current["implementation_outcome"] = payload.get("implementation_outcome") or ""
    if payload.get("implemented_report_id") is not None:
        current["implemented_report_id"] = payload.get("implemented_report_id")
    current["updated_at"] = utc_now_iso()
    current["updated_by"] = actor.actor_name
    current["closed_at"] = utc_now_iso() if current.get("status") == "CLOSED" else None
    repository._update(tables.REPORT_CHANGE_REQUESTS, current, user_token=actor.user_token)
    repository._create_audit_event(
        "report_change_request",
        request_id,
        f"ACTION_{action}" if action else "UPDATE",
        actor,
        changes=payload,
    )
    return repository.get_report_change_request(request_id, user_token=actor.user_token)


def add_request_correspondence(
    repository,
    parent_entity_type: str,
    parent_entity_id: str,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any]:
    now = utc_now_iso()
    record = {
        "id": payload.get("id") or f"corr-{uuid4().hex[:12]}",
        "parent_entity_type": parent_entity_type,
        "parent_entity_id": parent_entity_id,
        "direction": payload.get("direction") or "OUTBOUND",
        "channel": payload.get("channel") or "EMAIL",
        "occurred_at": payload.get("occurred_at") or now,
        "participants_json": payload.get("participants") or payload.get("participants_json") or [],
        "subject": payload.get("subject") or "",
        "summary": payload.get("summary") or "",
        "external_message_id": payload.get("external_message_id"),
        "external_thread_id": payload.get("external_thread_id"),
        "evidence_url": payload.get("evidence_url"),
        "created_at": now,
        "created_by": actor.actor_name,
        "updated_at": now,
        "updated_by": actor.actor_name,
        "is_active": 1,
    }
    repository._insert(tables.CORRESPONDENCE, record, user_token=actor.user_token)
    repository._create_audit_event(
        "correspondence",
        record["id"],
        "CREATE",
        actor,
        changes=record,
    )
    return record


def _next_business_id(repository, table_name: str, prefix: str) -> str:
    rows = repository._fetch_all_sql(
        "shared/select_ids.sql",
        table=repository.qualify(table_name),
        column="business_id",
    )
    current_year = utc_now_iso()[:4]
    highest = 0
    pattern = re.compile(rf"{re.escape(prefix)}-(\d{{4}})-(\d+)$")
    for row in rows:
        value = str(row.get("business_id") or "")
        match = pattern.search(value)
        if match and match.group(1) == current_year:
            highest = max(highest, int(match.group(2)))
    return f"{prefix}-{current_year}-{highest + 1:03d}"


__all__ = [
    "add_request_correspondence",
    "apply_adhoc_request_action",
    "apply_report_change_request_action",
    "create_adhoc_request",
    "create_report_change_request",
]
