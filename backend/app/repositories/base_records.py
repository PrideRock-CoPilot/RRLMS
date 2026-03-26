# Breadcrumbs: backend > app > repositories > base records
# Purpose: Own shared repository record normalization, identifier, and audit helpers.
# Public contract: Exports record-level repository helpers used by the shared repository base facade.
from __future__ import annotations

import json
from pathlib import Path
import re
from typing import Any
from uuid import uuid4

from ..lib.auth import ActorContext
from ..lib.batched_audit_writer import AuditEventBuffer
from ..sql import table_names as tables
from .base_runtime import utc_now_iso

# Module-level audit buffer instance shared across the backend.
_audit_buffer = AuditEventBuffer()


# Section: record helpers

def normalize_value(value: Any) -> Any:
    if isinstance(value, bool):
        return 1 if value else 0
    if isinstance(value, (dict, list)):
        return json.dumps(value)
    if isinstance(value, Path):
        return str(value)
    return value


def parse_json(value: Any, fallback: Any) -> Any:
    if value in (None, ""):
        return fallback
    if isinstance(value, (dict, list)):
        return value
    try:
        return json.loads(value)
    except (TypeError, json.JSONDecodeError):
        return fallback


def insert_record(repository, table_name: str, record: dict[str, Any], user_token: str | None = None) -> None:
    columns = list(record.keys())
    sql = repository._sql(
        "shared/insert_record.sql",
        table=repository.qualify(table_name),
        columns=", ".join(columns),
        placeholders=", ".join(["?"] * len(columns)),
    )
    params = [normalize_value(record[column]) for column in columns]
    repository.db.execute(
        sql,
        params,
        user_token=user_token,
        operation_name=f"insert:{table_name}",
    )


def update_record(repository, table_name: str, record: dict[str, Any], user_token: str | None = None) -> None:
    columns = [column for column in record.keys() if column != "id"]
    sql = repository._sql(
        "shared/update_record_by_id.sql",
        table=repository.qualify(table_name),
        assignments=", ".join(f"{column} = ?" for column in columns),
    )
    params = [normalize_value(record[column]) for column in columns] + [record["id"]]
    repository.db.execute(
        sql,
        params,
        user_token=user_token,
        operation_name=f"update:{table_name}",
    )


def upsert_record(repository, table_name: str, record: dict[str, Any], user_token: str | None = None) -> None:
    exists = repository._fetch_one_sql(
        "shared/select_existing_id.sql",
        [record["id"]],
        user_token=user_token,
        table=repository.qualify(table_name),
    )
    if exists:
        update_record(repository, table_name, record, user_token=user_token)
        return
    insert_record(repository, table_name, record, user_token=user_token)


def next_id(repository, prefix: str, table_name: str) -> str:
    rows = repository._fetch_all_sql(
        "shared/select_ids.sql",
        table=repository.qualify(table_name),
        column="id",
    )
    highest = 0
    pattern = re.compile(rf"{re.escape(prefix)}-(\d+)$")
    for row in rows:
        value = row.get("id", "")
        match = pattern.search(value)
        if match:
            highest = max(highest, int(match.group(1)))
    return f"{prefix}-{highest + 1:03d}"


def next_submission_id(repository) -> str:
    rows = repository._fetch_all_sql(
        "submissions/select_submission_ids.sql",
        table=repository.qualify(tables.SUBMISSION_INSTANCES),
    )
    highest = 0
    pattern = re.compile(r"SUB-(\d{4})-(\d+)$")
    current_year = utc_now_iso()[:4]
    for row in rows:
        value = row.get("submission_id", "")
        match = pattern.search(value)
        if match and match.group(1) == current_year:
            highest = max(highest, int(match.group(2)))
    return f"SUB-{current_year}-{highest + 1:03d}"


def create_audit_event(
    repository,
    entity_type: str,
    entity_id: str,
    action: str,
    actor: ActorContext,
    changes: dict[str, Any] | None = None,
    reason: str = "",
    comments: str = "",
) -> None:
    record = {
        "id": f"audit-{uuid4().hex}",
        "entity_type": entity_type,
        "entity_id": entity_id,
        "action": action,
        "actor_id": actor.actor_id,
        "actor_name": actor.actor_name,
        "actor_role": actor.actor_role,
        "reason": reason,
        "comments": comments,
        "changes_json": changes or {},
        "created_at": utc_now_iso(),
    }
    if _audit_buffer.stage(record):
        return
    # No request buffer active (background jobs, bootstrap) — write immediately.
    insert_record(
        repository,
        tables.AUDIT_LOG,
        record,
        user_token=actor.user_token,
    )


def get_audit_buffer() -> AuditEventBuffer:
    """Return the module-level audit buffer for request lifecycle management."""
    return _audit_buffer


__all__ = [
    "create_audit_event",
    "get_audit_buffer",
    "insert_record",
    "next_id",
    "next_submission_id",
    "normalize_value",
    "parse_json",
    "update_record",
    "upsert_record",
]
