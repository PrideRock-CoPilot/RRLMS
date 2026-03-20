# Breadcrumbs: backend > app > repositories > submission mutations
# Purpose: Own submission write helpers for the repository layer.
# Public contract: Exports submission mutation helpers used by the submissions repository facade.
from __future__ import annotations

from typing import Any
from uuid import uuid4

from ..lib.auth import ActorContext
from ..sql import table_names as tables
from .submission_activity import add_submission_activity
from .base import _date_only, utc_now_iso


# Section: submission write helpers

def create_submission_bundle(
    repository,
    *,
    submission_record: dict[str, Any],
    task_records: list[dict[str, Any]],
    approval_records: list[dict[str, Any]],
    artifact_records: list[dict[str, Any]],
    comment_records: list[dict[str, Any]],
    activity_records: list[dict[str, Any]],
    actor: ActorContext,
) -> dict[str, Any]:
    repository._insert(tables.SUBMISSION_INSTANCES, submission_record, user_token=actor.user_token)
    for table_name, records in _bundle_table_records(
        task_records,
        approval_records,
        artifact_records,
        comment_records,
        activity_records,
    ):
        for record in records:
            repository._insert(table_name, record, user_token=actor.user_token)
    repository._create_audit_event("submission_instance", submission_record["id"], "CREATE", actor, changes=submission_record)
    return repository.get_submission_detail(submission_record["id"], user_token=actor.user_token) or {"submission": submission_record}


def save_submission_instance(repository, submission_record: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
    repository._update(tables.SUBMISSION_INSTANCES, submission_record, user_token=actor.user_token)
    return submission_record


def save_submission_approval(repository, approval_record: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
    repository._update(tables.SUBMISSION_APPROVALS, approval_record, user_token=actor.user_token)
    return approval_record


def record_submission_action(repository, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
    record = {
        "id": payload.get("id") or f"SACT-{uuid4().hex[:8].upper()}",
        "submission_id": submission_id,
        "action_type": payload.get("action_type") or payload.get("action"),
        "reason": payload.get("reason", ""),
        "effective_date": payload.get("effective_date") or _date_only(utc_now_iso()),
        "comments": payload.get("comments", ""),
        "metadata_json": payload.get("metadata_json") or payload.get("metadata") or {},
        "created_at": utc_now_iso(),
        "created_by": actor.actor_name,
        "is_active": 1,
    }
    repository._insert(tables.SUBMISSION_ACTIONS, record, user_token=actor.user_token)
    repository._create_audit_event("submission_action", record["id"], "CREATE", actor, changes=record)
    return record


def add_submission_task(repository, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
    now = utc_now_iso()
    task_name = payload.get("task_name", "New Task")
    task_id = payload.get("id") or f"TASK-{uuid4().hex[:8].upper()}"
    repository._insert(
        tables.SUBMISSION_TASKS,
        {
            "id": task_id,
            "submission_id": submission_id,
            "task_name": task_name,
            "status": payload.get("status", "TODO"),
            "assignee": payload.get("assignee", actor.actor_name),
            "due_date": payload.get("due_date") or _date_only(now),
            "created_at": now,
            "completed_at": None,
            "description": payload.get("description", ""),
            "is_active": 1,
        },
        user_token=actor.user_token,
    )
    add_submission_activity(repository, submission_id, "Task Created", actor.actor_name, f"Created task: {task_name}", user_token=actor.user_token)
    repository._create_audit_event("task_instance", task_id, "CREATE", actor, changes=payload)
    return repository.get_submission_detail(submission_id, user_token=actor.user_token)


def save_submission_task_record(
    repository,
    task_record: dict[str, Any],
    *,
    user_token: str | None = None,
) -> None:
    repository._insert(tables.SUBMISSION_TASKS, task_record, user_token=user_token)


def update_submission_task(
    repository,
    submission_id: str,
    task_id: str,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any] | None:
    existing = repository._fetch_one_sql(
        "submissions/select_submission_task_by_id_and_submission.sql",
        [task_id, submission_id],
        user_token=actor.user_token,
        table=repository.qualify(tables.SUBMISSION_TASKS),
    )
    if not existing:
        return None
    status = payload.get("status", existing["status"])
    existing["status"] = status
    existing["completed_at"] = utc_now_iso() if status == "COMPLETED" else None
    existing["assignee"] = payload.get("assignee", existing["assignee"])
    existing["due_date"] = payload.get("due_date", existing["due_date"])
    existing["description"] = payload.get("description", existing.get("description"))
    repository._update(tables.SUBMISSION_TASKS, existing, user_token=actor.user_token)
    add_submission_activity(
        repository,
        submission_id,
        "Task Updated",
        actor.actor_name,
        f"Updated task {existing['task_name']} to {status}",
        user_token=actor.user_token,
    )
    repository._create_audit_event("task_instance", task_id, "UPDATE", actor, changes=payload)
    return repository.get_submission_detail(submission_id, user_token=actor.user_token)


def add_submission_artifact(repository, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
    artifact_name = payload.get("artifact_name", "New Artifact")
    artifact_id = payload.get("id") or f"ART-{uuid4().hex[:8].upper()}"
    repository._insert(
        tables.SUBMISSION_ARTIFACTS,
        {
            "id": artifact_id,
            "submission_id": submission_id,
            "artifact_name": artifact_name,
            "artifact_url": payload.get("artifact_url", ""),
            "artifact_type": payload.get("artifact_type", "REPORT_PACKAGE"),
            "version": payload.get("version", "v1.0"),
            "uploaded_by": actor.actor_name,
            "uploaded_at": utc_now_iso(),
            "file_size": payload.get("file_size", ""),
            "status": "Active",
            "is_active": 1,
        },
        user_token=actor.user_token,
    )
    add_submission_activity(repository, submission_id, "Artifact Added", actor.actor_name, f"Added artifact: {artifact_name}", user_token=actor.user_token)
    repository._create_audit_event("artifact_link", artifact_id, "ADD_LINK", actor, changes=payload)
    return repository.get_submission_detail(submission_id, user_token=actor.user_token)


def archive_submission_artifact(repository, submission_id: str, artifact_id: str, actor: ActorContext) -> dict[str, Any] | None:
    existing = repository._fetch_one_sql(
        "submissions/select_submission_artifact_by_id_and_submission.sql",
        [artifact_id, submission_id],
        user_token=actor.user_token,
        table=repository.qualify(tables.SUBMISSION_ARTIFACTS),
    )
    if not existing:
        return None
    existing["status"] = "Archived"
    existing["is_active"] = 0
    repository._update(tables.SUBMISSION_ARTIFACTS, existing, user_token=actor.user_token)
    add_submission_activity(repository, submission_id, "Artifact Archived", actor.actor_name, f"Archived artifact: {existing['artifact_name']}", user_token=actor.user_token)
    repository._create_audit_event("artifact_link", artifact_id, "ARCHIVE", actor)
    return repository.get_submission_detail(submission_id, user_token=actor.user_token)


def add_submission_comment(repository, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
    comment_id = payload.get("id") or f"SCMT-{uuid4().hex[:8].upper()}"
    repository._insert(
        tables.SUBMISSION_COMMENTS,
        {
            "id": comment_id,
            "submission_id": submission_id,
            "author": actor.actor_name,
            "author_role": actor.actor_role,
            "content": payload.get("content", ""),
            "created_at": utc_now_iso(),
            "is_active": 1,
        },
        user_token=actor.user_token,
    )
    add_submission_activity(repository, submission_id, "Comment Added", actor.actor_name, "Added submission comment", user_token=actor.user_token)
    repository._create_audit_event("submission_comment", comment_id, "CREATE", actor, changes=payload)
    return repository.get_submission_detail(submission_id, user_token=actor.user_token)


def _bundle_table_records(
    task_records: list[dict[str, Any]],
    approval_records: list[dict[str, Any]],
    artifact_records: list[dict[str, Any]],
    comment_records: list[dict[str, Any]],
    activity_records: list[dict[str, Any]],
) -> tuple[tuple[str, list[dict[str, Any]]], ...]:
    return (
        (tables.SUBMISSION_TASKS, task_records),
        (tables.SUBMISSION_APPROVALS, approval_records),
        (tables.SUBMISSION_ARTIFACTS, artifact_records),
        (tables.SUBMISSION_COMMENTS, comment_records),
        (tables.SUBMISSION_ACTIVITY, activity_records),
    )


__all__ = [
    "add_submission_artifact",
    "add_submission_comment",
    "add_submission_task",
    "archive_submission_artifact",
    "create_submission_bundle",
    "record_submission_action",
    "save_submission_approval",
    "save_submission_instance",
    "save_submission_task_record",
    "update_submission_task",
]
