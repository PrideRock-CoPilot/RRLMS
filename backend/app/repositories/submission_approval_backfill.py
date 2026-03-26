# Breadcrumbs: backend > app > repositories > submission approval backfill
# Purpose: Isolate legacy flattened submission-approval reads and writes for backfill and historical migration tooling.
# Public contract: Exports backfill-only helpers that translate native approval assignments into legacy approval-row shapes when needed.
from __future__ import annotations

from typing import Any

from ..lib.auth import ActorContext
from ..sql import table_names as tables


# Section: legacy approval compatibility helpers

def list_active_submission_approval_backfill_rows(
    repository,
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    assignments = repository.list_open_approval_assignments(user_token=user_token)
    if assignments:
        return [_native_assignment_as_legacy_approval_row(item) for item in assignments]
    return repository._fetch_all_sql(
        "submissions/select_active_submission_approvals.sql",
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVALS),
    )


def get_submission_approval_backfill_row(
    repository,
    submission_id: str,
    approval_id: str,
    *,
    user_token: str | None = None,
) -> dict[str, Any] | None:
    runtime_assignment = repository.get_approval_assignment(
        approval_id,
        user_token=user_token,
    )
    if runtime_assignment and runtime_assignment["submission_id"] == submission_id:
        return _native_assignment_as_legacy_approval_row(runtime_assignment)
    return repository._fetch_one_sql(
        "submissions/select_submission_approval_by_id_and_submission.sql",
        [approval_id, submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVALS),
    )


def list_submission_approval_backfill_rows(
    repository,
    submission_id: str,
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    runtime_assignments = repository.list_submission_approval_assignments(
        submission_id,
        user_token=user_token,
    )
    if runtime_assignments:
        return [_native_assignment_as_legacy_approval_row(item) for item in runtime_assignments]
    return repository._fetch_all_sql(
        "submissions/select_submission_approvals_by_submission.sql",
        [submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVALS),
    )


def save_submission_approval_backfill_row(
    repository,
    approval_record: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any]:
    repository._update(tables.SUBMISSION_APPROVALS, approval_record, user_token=actor.user_token)
    return approval_record


def _native_assignment_as_legacy_approval_row(assignment: dict[str, Any]) -> dict[str, Any]:
    status = str(assignment.get("status") or "")
    if status in {"ACTIVE", "PENDING", "ESCALATED"}:
        approval_status = "Pending"
    elif status == "APPROVED":
        approval_status = "Approved"
    else:
        approval_status = "Rejected"
    return {
        "id": assignment["id"],
        "submission_id": assignment["submission_id"],
        "step_order": int(assignment.get("workflow_step_order") or 0),
        "step_name": assignment.get("workflow_step_name") or "Approval",
        "approver_name": assignment.get("assignee_name") or "",
        "approver_email": assignment.get("assignee_email") or "",
        "approver_role": assignment.get("assignee_role") or "",
        "status": approval_status,
        "approved_at": assignment.get("resolved_at"),
        "comments": assignment.get("resolved_comments") or "",
        "due_date": assignment.get("due_at"),
        "sla_days": None,
        "is_required": 1,
        "is_current_step": status in {"ACTIVE", "ESCALATED"},
    }


__all__ = [
    "get_submission_approval_backfill_row",
    "list_active_submission_approval_backfill_rows",
    "list_submission_approval_backfill_rows",
    "save_submission_approval_backfill_row",
]
