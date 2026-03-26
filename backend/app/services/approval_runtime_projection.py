# Breadcrumbs: backend > app > services > approval runtime projection
# Purpose: Centralize native approval-assignment and approval-group projection helpers for runtime reads and authorization.
# Public contract: Exports pure native-runtime helpers used by approval services, submission enrichment, and authorization checks.
from __future__ import annotations

from typing import Any, Iterable

from ..domain.constants import (
    APPROVAL_ASSIGNMENT_ACTIVE,
    APPROVAL_ASSIGNMENT_ESCALATED,
    APPROVAL_ASSIGNMENT_PENDING,
)


ACTIONABLE_ASSIGNMENT_STATUSES = {
    APPROVAL_ASSIGNMENT_ACTIVE,
    APPROVAL_ASSIGNMENT_ESCALATED,
}
UNRESOLVED_ASSIGNMENT_STATUSES = ACTIONABLE_ASSIGNMENT_STATUSES | {
    APPROVAL_ASSIGNMENT_PENDING,
}


# Section: native approval-runtime projection helpers

def assignment_sort_key(assignment: dict[str, Any]) -> tuple[int, int, str, str]:
    return (
        int(assignment.get("workflow_step_order") or 0),
        int(assignment.get("assignment_order") or 0),
        str(assignment.get("due_at") or ""),
        str(assignment.get("id") or ""),
    )


def sort_runtime_assignments(assignments: Iterable[dict[str, Any]]) -> list[dict[str, Any]]:
    return sorted((dict(assignment) for assignment in assignments), key=assignment_sort_key)


def assignment_status(value: dict[str, Any] | str | None) -> str:
    if isinstance(value, dict):
        value = value.get("status")
    return str(value or "").strip().upper()


def is_actionable_assignment(value: dict[str, Any] | str | None) -> bool:
    return assignment_status(value) in ACTIONABLE_ASSIGNMENT_STATUSES


def is_unresolved_assignment(value: dict[str, Any] | str | None) -> bool:
    return assignment_status(value) in UNRESOLVED_ASSIGNMENT_STATUSES


def current_actionable_assignment(assignments: Iterable[dict[str, Any]]) -> dict[str, Any] | None:
    return next(
        (
            assignment
            for assignment in sort_runtime_assignments(assignments)
            if is_actionable_assignment(assignment)
        ),
        None,
    )


def unresolved_assignment_count(assignments: Iterable[dict[str, Any]]) -> int:
    return len([assignment for assignment in assignments if is_unresolved_assignment(assignment)])


def assignment_actor_candidates(assignment: dict[str, Any]) -> tuple[set[str], set[str]]:
    text_candidates = {
        str(assignment.get("assignee_name") or "").strip().lower(),
        str(assignment.get("assignee_email") or "").strip().lower(),
    }
    text_candidates.discard("")
    role_candidates = {
        str(assignment.get("assignee_role") or "").strip().upper(),
    }
    role_candidates.discard("")
    return text_candidates, role_candidates


def find_group_for_assignment(
    groups: Iterable[dict[str, Any]],
    assignment: dict[str, Any],
) -> dict[str, Any] | None:
    group_id = str(assignment.get("group_id") or "")
    return next((group for group in groups if str(group.get("id") or "") == group_id), None)


def build_pending_assignment_item(
    submission: dict[str, Any],
    assignment: dict[str, Any],
    group: dict[str, Any] | None,
) -> dict[str, Any]:
    review_link_status = "ACTIVE" if assignment.get("review_link_token_id") else "MISSING"
    return {
        "id": assignment["id"],
        "submission_record_id": submission["id"],
        "submission_id": submission["submission_id"],
        "report_id": submission["report_id"],
        "report_name": submission["report_name"],
        "payor": submission["payor"],
        "state": submission["state"],
        "lob": submission["lob"],
        "workflow_state": submission["workflow_state"],
        "workflow_step_name": assignment["workflow_step_name"],
        "assignment_order": int(assignment.get("assignment_order") or 0),
        "assignee_name": assignment["assignee_name"],
        "assignee_role": assignment["assignee_role"],
        "assignment_status": assignment["status"],
        "group_mode": group.get("approval_mode") if group else "",
        "group_status": group.get("status") if group else "",
        "due_at": assignment.get("due_at"),
        "reminder_count": int(assignment.get("reminder_count") or 0),
        "is_escalated": bool(assignment.get("escalated_at")),
        "is_delegated": bool(assignment.get("delegated_from_assignment_id")),
        "review_link_status": review_link_status,
        "submission_due_to_state": submission["due_to_state"],
        "submission_sla_status": submission.get("submission_sla_status", "NORMAL"),
        "task_sla_status": submission.get("task_sla_status", "NORMAL"),
        "next_due_at": submission.get("next_due_at"),
        "alert_count": submission.get("alert_count", 0),
    }


__all__ = [
    "ACTIONABLE_ASSIGNMENT_STATUSES",
    "UNRESOLVED_ASSIGNMENT_STATUSES",
    "assignment_actor_candidates",
    "assignment_sort_key",
    "assignment_status",
    "build_pending_assignment_item",
    "current_actionable_assignment",
    "find_group_for_assignment",
    "is_actionable_assignment",
    "is_unresolved_assignment",
    "sort_runtime_assignments",
    "unresolved_assignment_count",
]
