# Breadcrumbs: backend > app > repositories > admin exports
# Purpose: Own export-job persistence helpers for the admin repository layer.
# Public contract: Exports export job and artifact helpers used by the admin repository facade.
from __future__ import annotations

from typing import Any
from uuid import uuid4

from ..lib.auth import ActorContext
from ..sql import table_names as tables
from .base import utc_now_iso


def create_export_job(repository, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
    record = {
        "id": payload.get("id") or f"exp-{uuid4().hex[:10]}",
        "requested_at": payload.get("requested_at") or utc_now_iso(),
        "job_type": payload.get("job_type", ""),
        "format": payload.get("format", "csv"),
        "status": payload.get("status", "QUEUED"),
        "runs": int(payload.get("runs") or 0),
        "requested_by": payload.get("requested_by") or actor.actor_name,
        "requested_by_actor_email": payload.get("requested_by_actor_email") or actor.actor_email,
        "download_url": payload.get("download_url"),
        "is_active": 1,
    }
    repository._insert(tables.EXPORT_JOBS, record, user_token=actor.user_token)
    repository._create_audit_event("export_job", record["id"], "CREATE", actor, changes=record)
    return record


def archive_export_job(repository, export_job_id: str, actor: ActorContext) -> dict[str, Any] | None:
    existing = repository._fetch_one_sql(
        "analytics/select_export_job_by_id.sql",
        [export_job_id],
        user_token=actor.user_token,
        table=repository.qualify(tables.EXPORT_JOBS),
    )
    if not existing:
        return None
    record = {**existing, "id": export_job_id, "status": "ARCHIVED", "is_active": 0}
    repository._update(tables.EXPORT_JOBS, record, user_token=actor.user_token)
    repository._create_audit_event("export_job", export_job_id, "ARCHIVE", actor)
    return record


def update_export_job(repository, export_job_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
    existing = repository._fetch_one_sql(
        "analytics/select_export_job_by_id.sql",
        [export_job_id],
        user_token=actor.user_token,
        table=repository.qualify(tables.EXPORT_JOBS),
    )
    if not existing:
        return None
    record = {**existing, **payload, "id": export_job_id}
    repository._update(tables.EXPORT_JOBS, record, user_token=actor.user_token)
    return record


def get_export_job(repository, export_job_id: str, *, user_token: str | None = None) -> dict[str, Any] | None:
    return repository._fetch_one_sql(
        "analytics/select_export_job_by_id.sql",
        [export_job_id],
        user_token=user_token,
        table=repository.qualify(tables.EXPORT_JOBS),
    )


def save_export_artifact(repository, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
    record = {
        "id": payload.get("id") or f"exp-art-{uuid4().hex[:10]}",
        "export_job_id": payload.get("export_job_id", ""),
        "file_name": payload.get("file_name", "export.csv"),
        "mime_type": payload.get("mime_type", "text/csv;charset=utf-8"),
        "content_text": payload.get("content_text", ""),
        "created_at": payload.get("created_at") or utc_now_iso(),
        "is_active": 1,
    }
    repository._insert(tables.EXPORT_ARTIFACTS, record, user_token=actor.user_token)
    return record


def get_export_artifact(repository, export_job_id: str, *, user_token: str | None = None) -> dict[str, Any] | None:
    rows = repository._fetch_all_sql(
        "analytics/select_export_artifact_by_job.sql",
        [export_job_id],
        user_token=user_token,
        table=repository.qualify(tables.EXPORT_ARTIFACTS),
    )
    return rows[0] if rows else None


__all__ = [
    "archive_export_job",
    "create_export_job",
    "get_export_artifact",
    "get_export_job",
    "save_export_artifact",
    "update_export_job",
]
