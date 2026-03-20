# Breadcrumbs: backend > app > repositories > report mutations
# Purpose: Own report-definition write helpers for the repository layer.
# Public contract: Exports report mutation helpers used by the reports repository facade.
from __future__ import annotations

from typing import Any

from ..lib.auth import ActorContext
from ..sql import table_names as tables
from .base import utc_now_iso
from .report_collection_sync import sync_report_collection


# Section: report write helpers

def save_report_definition(repository, payload: dict[str, Any], actor: ActorContext, report_id: str | None = None) -> dict[str, Any]:
    now = utc_now_iso()
    existing = None
    current_id = report_id or payload.get("id")
    if current_id:
        existing = repository._fetch_one_sql(
            "reports/select_report_definition_by_id.sql",
            [current_id],
            user_token=actor.user_token,
            table=repository.qualify(tables.REPORT_DEFINITIONS),
        )
    if not current_id:
        current_id = repository._next_id("RPT", tables.REPORT_DEFINITIONS)

    email_template = payload.get("email_template") or {}
    email_template_id = email_template.get("id") or payload.get("email_template_id") or "TMPL-DEFAULT"
    if email_template:
        repository._upsert(
            tables.EMAIL_TEMPLATES,
            {
                "id": email_template_id,
                "name": email_template.get("name") or "Report Approval Template",
                "subject": email_template.get("subject") or "Approval Required",
                "logo_url": email_template.get("logoUrl") or email_template.get("logo_url") or "",
                "brand_color": email_template.get("brandColor") or email_template.get("brand_color") or "#2d8b5f",
                "blocks_json": email_template.get("blocks") or email_template.get("blocks_json") or [],
                "is_default": 1 if email_template_id == "TMPL-DEFAULT" else 0,
                "created_by": actor.actor_name,
                "created_at": existing.get("created_at") if existing else now,
                "updated_at": now,
                "is_active": 1,
            },
            user_token=actor.user_token,
        )

    layout_templates = payload.get("layout_templates") or []
    selected_layout_template_id = payload.get("selected_layout_template_id") or next(
        (template.get("id") for template in layout_templates if template.get("id")),
        None,
    )
    report_record = {
        "id": current_id,
        "report_name": payload.get("report_name", ""),
        "payor": payload.get("payor", ""),
        "state": payload.get("state", ""),
        "lob": payload.get("lob", ""),
        "regulatory_body": payload.get("regulatory_body", ""),
        "frequency": payload.get("frequency", "Monthly"),
        "due_day": _parse_due_day(payload.get("due_day")),
        "sla_profile_id": payload.get("sla_profile_id"),
        "description": payload.get("description") or "",
        "submission_channel": payload.get("submission_channel") or "MANUAL",
        "selected_layout_template_id": selected_layout_template_id,
        "report_formats_json": payload.get("report_formats") or [],
        "approval_path_json": [],
        "workflow_steps_json": payload.get("workflow_steps") or [],
        "workflow_timeline_json": payload.get("workflow_timeline") or {},
        "email_template_id": email_template_id,
        "is_active": int(existing.get("is_active", 1) if existing else 1),
        "created_at": existing.get("created_at") if existing else now,
        "created_by": existing.get("created_by") if existing else actor.actor_name,
        "updated_at": now,
        "updated_by": actor.actor_name,
        "deactivated_at": existing.get("deactivated_at") if existing else None,
        "deactivated_by": existing.get("deactivated_by") if existing else None,
    }
    repository._upsert(tables.REPORT_DEFINITIONS, report_record, user_token=actor.user_token)

    sync_report_collection(
        repository,
        tables.REPORT_LAYOUT_TEMPLATES,
        "report_id",
        current_id,
        payload.get("layout_templates") or [],
        actor,
        {
            "template_name": "New Layout Template",
            "version": "v1.0.0",
            "delimiter": ",",
            "include_headers": 1,
            "custom_header_row": "",
            "include_footers": 0,
            "footer_content": "",
            "filename_pattern": "{{REPORT_NAME}}_{{YYYY}}_{{MM}}.csv",
            "sections_json": [],
            "effective_date": None,
            "expiration_date": None,
            "created_by": actor.actor_name,
            "created_at": now,
            "is_active": 1,
        },
    )
    sync_report_collection(
        repository,
        tables.REPORT_SQL_QUERIES,
        "report_id",
        current_id,
        payload.get("sql_queries") or [],
        actor,
        {
            "query_text": "",
            "version": "v1.0.0",
            "change_description": "",
            "created_by": actor.actor_name,
            "created_at": now,
            "is_active": 1,
        },
    )
    sync_report_collection(
        repository,
        tables.REPORT_STORAGE_LINKS,
        "report_id",
        current_id,
        payload.get("storage_links") or [],
        actor,
        {
            "link_type": "SHAREPOINT",
            "link_url": "",
            "link_name": "",
            "description": "",
            "created_at": now,
            "is_active": 1,
        },
    )
    sync_report_collection(
        repository,
        tables.REPORT_NOTES,
        "report_id",
        current_id,
        payload.get("notes") or [],
        actor,
        {
            "content": "",
            "author": actor.actor_name,
            "created_at": now,
            "is_pinned": 0,
            "is_active": 1,
        },
    )
    sync_report_collection(
        repository,
        tables.REPORT_COMMENTS,
        "report_id",
        current_id,
        payload.get("comments") or [],
        actor,
        {
            "tab_context": "basic",
            "content": "",
            "author": actor.actor_name,
            "author_role": actor.actor_role,
            "created_at": now,
            "is_active": 1,
        },
    )

    repository._create_audit_event("report_definition", current_id, "UPDATE" if existing else "CREATE", actor, changes=payload)
    return repository.get_report_editor(current_id, user_token=actor.user_token) or report_record


def set_report_active_state(repository, report_id: str, active: bool, actor: ActorContext) -> dict[str, Any] | None:
    existing = repository._fetch_one_sql(
        "reports/select_report_definition_by_id.sql",
        [report_id],
        user_token=actor.user_token,
        table=repository.qualify(tables.REPORT_DEFINITIONS),
    )
    if not existing:
        return None
    now = utc_now_iso()
    existing["is_active"] = 1 if active else 0
    existing["updated_at"] = now
    existing["updated_by"] = actor.actor_name
    existing["deactivated_at"] = None if active else now
    existing["deactivated_by"] = None if active else actor.actor_name
    repository._update(tables.REPORT_DEFINITIONS, existing, user_token=actor.user_token)
    repository._create_audit_event("report_definition", report_id, "ACTIVATE" if active else "DEACTIVATE", actor)
    return repository.get_report(report_id)


def _parse_due_day(value: Any) -> int | None:
    if value in (None, "", "As Needed", "End of Quarter", "End of Year"):
        return None
    return int(value)


__all__ = ["save_report_definition", "set_report_active_state"]
