"""
Breadcrumbs: backend > app > services > submission record builders
Purpose: Build submission-time records from report definitions without mixing record assembly into service facades.
Public contract: Exports pure-ish helpers for assigned analyst, initial tasks, legacy approval fallbacks, artifacts, and comments.
"""
from __future__ import annotations

from datetime import date, timedelta
from typing import Any
from uuid import uuid4

from ..domain.constants import APPROVAL_PENDING, TASK_STATUS_COMPLETED, TASK_STATUS_TODO
from ..lib.url_validation import validate_artifact_url
from ..repositories.base import utc_now_iso
from .submission_timeline import SubmissionSchedule


WORKFLOW_TASK_TYPES = {"TASK", "AUTO_ACTION"}


def assigned_analyst(report_definition: dict[str, Any], actor_name: str) -> str:
    workflow_steps = report_definition.get("workflow_steps") or []
    for step in workflow_steps:
        assignee_name = str(step.get("assignee_name") or "").strip()
        if assignee_name:
            return assignee_name
        targets = step.get("assignment_targets_json") or []
        if targets:
            target_name = str(targets[0].get("name") or "").strip()
            if target_name:
                return target_name
    approval_path = report_definition.get("approval_path") or []
    if approval_path:
        return approval_path[0].get("approver_name") or actor_name
    return actor_name


def workflow_step_due_date(due_to_state: date, sla_days: Any) -> str:
    return (due_to_state - timedelta(days=int(sla_days or 3))).isoformat()


def build_workflow_task_record(
    *,
    submission_id: str,
    step: dict[str, Any],
    default_assignee: str,
    created_at: str | None = None,
) -> dict[str, Any]:
    created_timestamp = created_at or utc_now_iso()
    auto_complete = bool(step.get("auto_complete"))
    return {
        "id": f"TASK-{uuid4().hex[:8].upper()}",
        "submission_id": submission_id,
        "task_name": step.get("step_name", "Task"),
        "status": TASK_STATUS_COMPLETED if auto_complete else TASK_STATUS_TODO,
        "assignee": step.get("assignee_name", default_assignee),
        "due_date": workflow_step_due_date(step["due_to_state"], step.get("sla_days", 3)),
        "created_at": created_timestamp,
        "completed_at": created_timestamp if auto_complete else None,
        "description": step.get("task_description", ""),
        "is_active": 1,
        "step_order": step.get("step_order", 0),
        "step_type": step.get("step_type"),
    }


def build_workflow_approval_record(
    *,
    submission_id: str,
    step: dict[str, Any],
    default_approver_name: str,
    default_approver_role: str,
    default_step_order: int | None = None,
) -> dict[str, Any]:
    return {
        "id": f"APR-{uuid4().hex[:8].upper()}",
        "submission_id": submission_id,
        "step_order": step.get("step_order", default_step_order),
        "step_name": step.get("step_name", "Approval"),
        "approver_name": step.get("assignee_name", default_approver_name),
        "approver_role": step.get("assignee_role", default_approver_role),
        "status": APPROVAL_PENDING,
        "approved_at": None,
        "comments": "",
        "is_active": 1,
        "sla_days": step.get("sla_days", 3),
        "is_required": step.get("is_required", True),
    }


def build_initial_task_records(
    *,
    submission_id: str,
    report_name: str,
    assigned_analyst_name: str,
    schedule: SubmissionSchedule,
    workflow_steps: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    created_at = utc_now_iso()
    task_records = [
        build_workflow_task_record(
            submission_id=submission_id,
            step={**step, "due_to_state": schedule.due_to_state},
            default_assignee=assigned_analyst_name,
            created_at=created_at,
        )
        for step in workflow_steps
        if step.get("step_type") in WORKFLOW_TASK_TYPES and not step.get("depends_on_step")
    ]

    if task_records:
        return task_records

    return [
        {
            "id": f"TASK-{uuid4().hex[:8].upper()}",
            "submission_id": submission_id,
            "task_name": "Data Extraction and Validation",
            "status": TASK_STATUS_TODO,
            "assignee": assigned_analyst_name,
            "due_date": schedule.internal_data_ready.isoformat(),
            "created_at": created_at,
            "completed_at": None,
            "description": f"Validate source data for {report_name}.",
            "is_active": 1,
        },
        {
            "id": f"TASK-{uuid4().hex[:8].upper()}",
            "submission_id": submission_id,
            "task_name": "Report Generation",
            "status": TASK_STATUS_TODO,
            "assignee": assigned_analyst_name,
            "due_date": schedule.idd.isoformat(),
            "created_at": created_at,
            "completed_at": None,
            "description": "Generate the report package using the active layout and SQL definition.",
            "is_active": 1,
        },
        {
            "id": f"TASK-{uuid4().hex[:8].upper()}",
            "submission_id": submission_id,
            "task_name": "Final Submission Package Review",
            "status": TASK_STATUS_TODO,
            "assignee": assigned_analyst_name,
            "due_date": schedule.due_to_plan.isoformat(),
            "created_at": created_at,
            "completed_at": None,
            "description": "Prepare the package for approval and final submission.",
            "is_active": 1,
        },
    ]


def build_initial_approval_records(
    *,
    submission_id: str,
    approval_path: list[dict[str, Any]],
    workflow_steps: list[dict[str, Any]],
    actor_name: str,
    actor_role: str,
) -> list[dict[str, Any]]:
    records: list[dict[str, Any]] = []
    for step in workflow_steps:
        if step.get("step_type") != "APPROVAL" or step.get("depends_on_step"):
            continue
        records.append(
            build_workflow_approval_record(
                submission_id=submission_id,
                step=step,
                default_approver_name=actor_name,
                default_approver_role=actor_role,
                default_step_order=len(records) + 1,
            )
        )

    if records:
        return records

    fallback_records: list[dict[str, Any]] = []
    for step in approval_path:
        fallback_records.append(
            {
                "id": f"APR-{uuid4().hex[:8].upper()}",
                "submission_id": submission_id,
                "step_order": step.get("step_order", len(fallback_records) + 1),
                "step_name": step.get("step_name", "Approval"),
                "approver_name": step.get("approver_name", actor_name),
                "approver_role": step.get("approver_role", actor_role),
                "status": APPROVAL_PENDING,
                "approved_at": None,
                "comments": "",
                "is_active": 1,
            }
        )
    return fallback_records


def build_artifact_records(
    *,
    submission_id: str,
    payload: dict[str, Any],
    actor_name: str,
    report_name: str,
) -> list[dict[str, Any]]:
    if not payload.get("artifact_url"):
        return []
    artifact_url = validate_artifact_url(str(payload["artifact_url"]))
    return [
        {
            "id": f"ART-{uuid4().hex[:8].upper()}",
            "submission_id": submission_id,
            "artifact_name": payload.get("artifact_name") or f"{report_name} package",
            "artifact_url": artifact_url,
            "artifact_type": "REPORT_PACKAGE",
            "version": "v1.0",
            "uploaded_by": actor_name,
            "uploaded_at": utc_now_iso(),
            "file_size": "",
            "status": "Active",
            "is_active": 1,
        }
    ]


def build_comment_records(
    *,
    submission_id: str,
    payload: dict[str, Any],
    actor_name: str,
    actor_role: str,
) -> list[dict[str, Any]]:
    content = str(payload.get("comments") or "").strip()
    if not content:
        return []
    return [
        {
            "id": f"SCMT-{uuid4().hex[:8].upper()}",
            "submission_id": submission_id,
            "author": actor_name,
            "author_role": actor_role,
            "content": content,
            "created_at": utc_now_iso(),
            "is_active": 1,
        }
    ]
