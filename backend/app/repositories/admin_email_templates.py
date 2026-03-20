# Breadcrumbs: backend > app > repositories > admin email templates
# Purpose: Own admin email-template persistence helpers for the repository layer.
# Public contract: Exports email-template helpers used by the admin repository facade.
from __future__ import annotations

from uuid import uuid4

from ..lib.auth import ActorContext
from ..sql import table_names as tables
from .base import utc_now_iso


def list_email_templates(repository, *, user_token: str | None = None) -> list[dict[str, object]]:
    rows = repository._fetch_all_sql(
        "email/select_active_email_templates.sql",
        user_token=user_token,
        table=repository.qualify(tables.EMAIL_TEMPLATES),
    )
    for row in rows:
        row["blocks_json"] = repository._parse_json(row.get("blocks_json"), [])
    return rows


def save_email_template(repository, template_id: str | None, payload: dict[str, object], actor: ActorContext) -> dict[str, object]:
    now = utc_now_iso()
    current_id = template_id or payload.get("id") or f"TMPL-{uuid4().hex[:8].upper()}"
    existing = repository._fetch_one_sql(
        "email/select_email_template_by_id.sql",
        [current_id],
        user_token=actor.user_token,
        table=repository.qualify(tables.EMAIL_TEMPLATES),
    )
    record = {
        "id": current_id,
        "name": payload.get("name", "Untitled Template"),
        "subject": payload.get("subject", "Approval Required"),
        "logo_url": payload.get("logoUrl") or payload.get("logo_url") or "",
        "brand_color": payload.get("brandColor") or payload.get("brand_color") or "#2d8b5f",
        "blocks_json": payload.get("blocks") or payload.get("blocks_json") or [],
        "is_default": int(payload.get("isDefault") or payload.get("is_default") or 0),
        "created_by": existing.get("created_by") if existing else actor.actor_name,
        "created_at": existing.get("created_at") if existing else now,
        "updated_at": now,
        "is_active": 1,
    }
    repository._upsert(tables.EMAIL_TEMPLATES, record, user_token=actor.user_token)
    if record["is_default"]:
        set_default_email_template(repository, current_id, actor)
    repository._create_audit_event("email_template", current_id, "UPDATE" if existing else "CREATE", actor, changes=payload)
    return repository._fetch_one_sql(
        "email/select_email_template_by_id.sql",
        [current_id],
        user_token=actor.user_token,
        table=repository.qualify(tables.EMAIL_TEMPLATES),
    ) or record


def set_default_email_template(repository, template_id: str, actor: ActorContext) -> None:
    for template in list_email_templates(repository, user_token=actor.user_token):
        template["is_default"] = 1 if template["id"] == template_id else 0
        repository._update(tables.EMAIL_TEMPLATES, template, user_token=actor.user_token)


def deactivate_email_template(repository, template_id: str, actor: ActorContext) -> bool:
    existing = repository._fetch_one_sql(
        "email/select_email_template_by_id.sql",
        [template_id],
        user_token=actor.user_token,
        table=repository.qualify(tables.EMAIL_TEMPLATES),
    )
    if not existing:
        return False
    if int(existing.get("is_default", 0)) == 1:
        raise ValueError("Default email template cannot be deleted")
    repository._update(
        tables.EMAIL_TEMPLATES,
        {"id": template_id, "is_active": 0, "updated_at": utc_now_iso()},
        user_token=actor.user_token,
    )
    repository._create_audit_event("email_template", template_id, "DEACTIVATE", actor)
    return True


__all__ = [
    "deactivate_email_template",
    "list_email_templates",
    "save_email_template",
    "set_default_email_template",
]
