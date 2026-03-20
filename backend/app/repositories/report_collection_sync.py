# Breadcrumbs: backend > app > repositories > report collection sync
# Purpose: Own shared report child-collection synchronization helpers for the repository layer.
# Public contract: Exports collection sync helpers used by report-definition mutations.
from __future__ import annotations

from typing import Any
from uuid import uuid4

from ..lib.auth import ActorContext
from ..sql import table_names as tables
from .base import utc_now_iso


def sync_report_collection(
    repository,
    table_name: str,
    parent_field: str,
    parent_id: str,
    items: list[dict[str, Any]],
    actor: ActorContext,
    defaults: dict[str, Any],
) -> None:
    existing_rows = repository._fetch_all_sql(
        "shared/select_ids_by_parent.sql",
        [parent_id],
        user_token=actor.user_token,
        table=repository.qualify(table_name),
        parent_field=parent_field,
    )
    existing_ids = {row["id"] for row in existing_rows}
    incoming_ids: set[str] = set()
    now = utc_now_iso()
    for item in items:
        item_id = item.get("id") or f"{table_name.lower()}-{uuid4().hex[:12]}"
        incoming_ids.add(item_id)
        record = {
            **defaults,
            **{key: item[key] for key in defaults if key in item},
            "id": item_id,
            parent_field: parent_id,
            "created_at": item.get("created_at") or defaults.get("created_at") or now,
        }
        if table_name == tables.REPORT_LAYOUT_TEMPLATES:
            record["sections_json"] = item.get("sections") or item.get("sections_json") or []
            record["include_headers"] = item.get("include_headers", defaults.get("include_headers", 1))
            record["include_footers"] = item.get("include_footers", defaults.get("include_footers", 0))
        if table_name == tables.REPORT_NOTES:
            record["is_pinned"] = item.get("is_pinned", defaults.get("is_pinned", 0))
        if item_id in existing_ids:
            repository._update(table_name, record, user_token=actor.user_token)
        else:
            repository._insert(table_name, record, user_token=actor.user_token)
    for removed_id in existing_ids - incoming_ids:
        repository._execute_sql(
            "shared/deactivate_record_by_id.sql",
            [removed_id],
            user_token=actor.user_token,
            table=repository.qualify(table_name),
        )


__all__ = ["sync_report_collection"]
