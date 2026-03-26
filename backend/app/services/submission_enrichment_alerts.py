"""
Breadcrumbs: backend > app > services > submission enrichment alerts
Purpose: Derive alert counts and pending approval inbox items from enriched submission packages.
Public contract: Exports alert-count and pending-approval helpers used by submission package assembly and inbox reads.
"""
from __future__ import annotations

from typing import Any, Callable

from ..domain.constants import (
    NOTIFICATION_TRIGGER_APPROVAL_OVERDUE,
    NOTIFICATION_TRIGGER_SUBMISSION_OVERDUE,
    NOTIFICATION_TRIGGER_TASK_OVERDUE,
)
from .approval_runtime_projection import (
    build_pending_assignment_item,
    current_actionable_assignment,
    find_group_for_assignment,
)


OVERDUE_NOTIFICATION_TRIGGERS = {
    NOTIFICATION_TRIGGER_APPROVAL_OVERDUE,
    NOTIFICATION_TRIGGER_SUBMISSION_OVERDUE,
    NOTIFICATION_TRIGGER_TASK_OVERDUE,
}


# Section: alert helpers

def build_alert_counts_by_submission(
    *,
    submission_ids: set[str],
    tasks_by_submission: dict[str, list[dict[str, Any]]],
    approval_assignments_by_submission: dict[str, list[dict[str, Any]]],
    notification_events: list[dict[str, Any]],
) -> dict[str, int]:
    counts = {submission_id: 0 for submission_id in submission_ids}
    task_to_submission = {
        task["id"]: submission_id
        for submission_id, task_rows in tasks_by_submission.items()
        for task in task_rows
    }
    assignment_to_submission = {
        assignment["id"]: submission_id
        for submission_id, assignment_rows in approval_assignments_by_submission.items()
        for assignment in assignment_rows
    }
    for event in notification_events:
        trigger = str(event.get("trigger_event", "")).strip().upper()
        if trigger not in OVERDUE_NOTIFICATION_TRIGGERS:
            continue
        related_entity_type = str(event.get("related_entity_type", "")).strip()
        related_entity_id = str(event.get("related_entity_id", "")).strip()
        submission_id = None
        if related_entity_type == "submission_instance":
            submission_id = related_entity_id
        elif related_entity_type == "submission_task":
            submission_id = task_to_submission.get(related_entity_id)
        elif related_entity_type in {"submission_approval", "approval_assignment"}:
            submission_id = assignment_to_submission.get(related_entity_id)
        if submission_id in counts:
            counts[submission_id] += 1
    return counts


# Section: pending approval helpers

def build_pending_approval_items(
    *,
    packages: list[dict[str, Any]],
    can_access_submission_approval: Callable[[dict[str, Any], dict[str, Any]], bool],
) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    for package in packages:
        submission = package["submission"]
        approval_groups = package.get("approval_groups", [])
        current_assignment = current_actionable_assignment(package.get("approval_assignments", []))
        if not current_assignment:
            continue
        if not can_access_submission_approval(submission, current_assignment):
            continue
        items.append(
            build_pending_assignment_item(
                submission,
                current_assignment,
                find_group_for_assignment(approval_groups, current_assignment),
            )
        )
    return sorted(
        items,
        key=lambda item: item.get("due_at") or item.get("next_due_at") or item["submission_due_to_state"],
    )


__all__ = [
    "OVERDUE_NOTIFICATION_TRIGGERS",
    "build_alert_counts_by_submission",
    "build_pending_approval_items",
]
