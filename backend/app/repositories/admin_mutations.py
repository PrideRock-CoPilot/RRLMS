# Breadcrumbs: backend > app > repositories > admin mutations
# Purpose: Own admin configuration write helpers for the repository layer.
# Public contract: Exports admin mutation helpers used by the admin repository facade.
from __future__ import annotations

from typing import Any
from uuid import uuid4

from ..lib.auth import ActorContext
from ..sql import table_names as tables
from .base import _date_only, utc_now_iso


# Section: admin configuration writes

def create_config_value(repository, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
    now = utc_now_iso()
    config_type = str(payload.get("config_type", "")).strip()
    display_value = str(payload.get("display_value") or payload.get("value") or "").strip()
    record = {
        "id": payload.get("id") or f"cfg-{config_type}-{uuid4().hex[:8]}",
        "config_type": config_type,
        "value_key": str(payload.get("value_key") or display_value).strip(),
        "display_value": display_value,
        "start_date": payload.get("start_date") or _date_only(now),
        "end_date": payload.get("end_date"),
        "created_by": actor.actor_name,
        "created_at": now,
        "is_active": 1,
    }
    repository._insert(tables.CONFIG_VALUES, record, user_token=actor.user_token)
    repository._create_audit_event("config_value", record["id"], "CREATE", actor, changes=record)
    return record


def end_config_value(repository, config_value_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
    existing = repository._fetch_one_sql(
        "shared/select_existing_id.sql",
        [config_value_id],
        user_token=actor.user_token,
        table=repository.qualify(tables.CONFIG_VALUES),
    )
    if not existing:
        return None
    end_date = payload.get("end_date") or _date_only(utc_now_iso())
    record = {"id": config_value_id, "end_date": end_date, "is_active": 1}
    repository._update(tables.CONFIG_VALUES, record, user_token=actor.user_token)
    repository._create_audit_event("config_value", config_value_id, "DEACTIVATE", actor, changes={"end_date": end_date})
    return record


def create_holiday(repository, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
    now = utc_now_iso()
    record = {
        "id": payload.get("id") or f"holiday-{uuid4().hex[:8]}",
        "calendar_code": payload.get("calendar_code", ""),
        "market_state": payload.get("market_state", ""),
        "name": payload.get("name", ""),
        "holiday_date": payload.get("holiday_date") or _date_only(now),
        "is_recurring": 1 if payload.get("is_recurring") else 0,
        "is_active": 1,
        "created_at": now,
        "updated_at": now,
    }
    repository._insert(tables.HOLIDAYS, record, user_token=actor.user_token)
    repository._create_audit_event("holiday", record["id"], "CREATE", actor, changes=record)
    return record


def create_role_scope(repository, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
    now = utc_now_iso()
    record = {
        "id": payload.get("id") or f"role-{uuid4().hex[:8]}",
        "principal": payload.get("principal", ""),
        "role": payload.get("role", ""),
        "lob": payload.get("lob") or None,
        "state": payload.get("state") or None,
        "submission_state": payload.get("submission_state") or None,
        "is_active": 1,
        "created_at": now,
        "updated_at": now,
    }
    repository._insert(tables.ROLE_SCOPES, record, user_token=actor.user_token)
    repository._create_audit_event("role_scope", record["id"], "CREATE", actor, changes=record)
    return record


def create_notification_rule(repository, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
    now = utc_now_iso()
    code = str(payload.get("code", "")).strip()
    record = {
        "id": payload.get("id") or f"rule-{uuid4().hex[:8]}",
        "code": code,
        "name": payload.get("name") or code.replace("_", " ").title(),
        "trigger_event": payload.get("trigger_event") or payload.get("trigger") or "",
        "channel": payload.get("channel") or "EMAIL",
        "recipients": payload.get("recipients") or "",
        "enabled": 1 if payload.get("enabled", True) else 0,
        "is_active": 1,
        "created_at": now,
        "updated_at": now,
    }
    repository._insert(tables.NOTIFICATION_RULES, record, user_token=actor.user_token)
    repository._create_audit_event("notification_rule", record["id"], "CREATE", actor, changes=record)
    return record


def create_notification_event(repository, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
    now = utc_now_iso()
    record = {
        "id": payload.get("id") or f"notif-{uuid4().hex[:10]}",
        "trigger_event": payload.get("trigger_event", ""),
        "channel": payload.get("channel", "EMAIL"),
        "recipients": payload.get("recipients", ""),
        "subject": payload.get("subject", ""),
        "body": payload.get("body", ""),
        "status": payload.get("status", "QUEUED"),
        "attempts": int(payload.get("attempts") or 0),
        "related_entity_type": payload.get("related_entity_type", "submission_instance"),
        "related_entity_id": payload.get("related_entity_id", ""),
        "error_message": payload.get("error_message") or "",
        "created_at": payload.get("created_at") or now,
        "updated_at": now,
        "sent_at": payload.get("sent_at"),
        "created_by": payload.get("created_by") or actor.actor_name,
        "is_active": 1,
    }
    repository._upsert(tables.NOTIFICATION_EVENTS, record, user_token=actor.user_token)
    return record


def update_notification_event(repository, event_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
    existing = repository._fetch_one_sql(
        "config/select_notification_event_by_id.sql",
        [event_id],
        user_token=actor.user_token,
        table=repository.qualify(tables.NOTIFICATION_EVENTS),
    )
    if not existing:
        return None
    record = {**existing, **payload, "id": event_id, "updated_at": utc_now_iso()}
    repository._update(tables.NOTIFICATION_EVENTS, record, user_token=actor.user_token)
    return record


def create_sla_profile(repository, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
    now = utc_now_iso()
    record = {
        "id": payload.get("id") or f"sla-{uuid4().hex[:8]}",
        "code": payload.get("code", ""),
        "name": payload.get("name", ""),
        "description": payload.get("description") or "",
        "review_days": int(payload.get("review_days") or 0),
        "submission_days": int(payload.get("submission_days") or 0),
        "active": 1 if payload.get("active", True) else 0,
        "created_at": now,
        "updated_at": now,
    }
    repository._insert(tables.SLA_PROFILES, record, user_token=actor.user_token)
    repository._create_audit_event("sla_profile", record["id"], "CREATE", actor, changes=record)
    return record


__all__ = [
    "create_config_value",
    "create_holiday",
    "create_notification_event",
    "create_notification_rule",
    "create_role_scope",
    "create_sla_profile",
    "end_config_value",
    "update_notification_event",
]
