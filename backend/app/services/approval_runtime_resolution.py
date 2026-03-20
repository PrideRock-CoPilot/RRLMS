# Breadcrumbs: backend > app > services > approval runtime resolution
# Purpose: Resolve native approval-group status and activation changes after assignment actions.
# Public contract: Exports pure approval-runtime resolution helpers used by the orchestration service.
from __future__ import annotations

from typing import Any

from ..domain.constants import (
    ANY_ACTIVATION_PRIMARY_SUBSET_FIRST,
    APPROVAL_ACTION_APPROVE,
    APPROVAL_ACTION_DENY,
    APPROVAL_ACTION_REQUEST_CLARIFICATION,
    APPROVAL_ACTION_REASSIGN,
    APPROVAL_ACTION_RETURN_FOR_REWORK,
    APPROVAL_ASSIGNMENT_ACTIVE,
    APPROVAL_ASSIGNMENT_APPROVED,
    APPROVAL_ASSIGNMENT_CLARIFICATION_REQUESTED,
    APPROVAL_ASSIGNMENT_DENIED,
    APPROVAL_ASSIGNMENT_PENDING,
    APPROVAL_ASSIGNMENT_REASSIGNED,
    APPROVAL_ASSIGNMENT_REWORK_REQUESTED,
    APPROVAL_GROUP_ACTIVE,
    APPROVAL_GROUP_APPROVED,
    APPROVAL_GROUP_CLARIFICATION_REQUESTED,
    APPROVAL_GROUP_DENIED,
    APPROVAL_GROUP_REWORK_REQUESTED,
    APPROVAL_MODE_ALL,
    APPROVAL_MODE_ANY,
    APPROVAL_MODE_SEQUENTIAL,
)


# Section: approval-runtime resolution helpers

def resolve_group_outcome(
    *,
    group: dict[str, Any],
    assignments: list[dict[str, Any]],
) -> dict[str, Any]:
    mode = group["approval_mode"]
    approved_count = len([item for item in assignments if item["status"] == APPROVAL_ASSIGNMENT_APPROVED])
    denied_count = len([item for item in assignments if item["status"] == APPROVAL_ASSIGNMENT_DENIED])
    clarification_count = len(
        [item for item in assignments if item["status"] == APPROVAL_ASSIGNMENT_CLARIFICATION_REQUESTED]
    )
    rework_count = len([item for item in assignments if item["status"] == APPROVAL_ASSIGNMENT_REWORK_REQUESTED])
    active_indexes = [index for index, item in enumerate(assignments) if item["status"] == APPROVAL_ASSIGNMENT_ACTIVE]
    pending_indexes = [index for index, item in enumerate(assignments) if item["status"] == APPROVAL_ASSIGNMENT_PENDING]

    if rework_count:
        return {"group_status": APPROVAL_GROUP_REWORK_REQUESTED, "activate_indexes": [], "cancel_pending": True}
    if clarification_count:
        return {
            "group_status": APPROVAL_GROUP_CLARIFICATION_REQUESTED,
            "activate_indexes": [],
            "cancel_pending": True,
        }
    if mode == APPROVAL_MODE_SEQUENTIAL:
        if denied_count:
            return {"group_status": APPROVAL_GROUP_DENIED, "activate_indexes": [], "cancel_pending": True}
        if approved_count >= len(assignments):
            return {"group_status": APPROVAL_GROUP_APPROVED, "activate_indexes": [], "cancel_pending": False}
        if not active_indexes and pending_indexes:
            return {"group_status": APPROVAL_GROUP_ACTIVE, "activate_indexes": [pending_indexes[0]], "cancel_pending": False}
        return {"group_status": APPROVAL_GROUP_ACTIVE, "activate_indexes": [], "cancel_pending": False}

    if mode == APPROVAL_MODE_ALL:
        if denied_count:
            return {"group_status": APPROVAL_GROUP_DENIED, "activate_indexes": [], "cancel_pending": True}
        if approved_count >= len(assignments):
            return {"group_status": APPROVAL_GROUP_APPROVED, "activate_indexes": [], "cancel_pending": False}
        return {"group_status": APPROVAL_GROUP_ACTIVE, "activate_indexes": [], "cancel_pending": False}

    minimum_approvals = max(1, int(group.get("minimum_approvals") or 1))
    if approved_count >= minimum_approvals:
        return {"group_status": APPROVAL_GROUP_APPROVED, "activate_indexes": [], "cancel_pending": True}
    if denied_count > max(0, len(assignments) - minimum_approvals):
        return {"group_status": APPROVAL_GROUP_DENIED, "activate_indexes": [], "cancel_pending": True}
    if (
        group.get("any_activation_strategy") == ANY_ACTIVATION_PRIMARY_SUBSET_FIRST
        and not active_indexes
        and pending_indexes
    ):
        return {"group_status": APPROVAL_GROUP_ACTIVE, "activate_indexes": pending_indexes, "cancel_pending": False}
    return {"group_status": APPROVAL_GROUP_ACTIVE, "activate_indexes": [], "cancel_pending": False}


def assignment_status_for_action(action_type: str) -> str:
    return {
        APPROVAL_ACTION_APPROVE: APPROVAL_ASSIGNMENT_APPROVED,
        APPROVAL_ACTION_DENY: APPROVAL_ASSIGNMENT_DENIED,
        APPROVAL_ACTION_REQUEST_CLARIFICATION: APPROVAL_ASSIGNMENT_CLARIFICATION_REQUESTED,
        APPROVAL_ACTION_REASSIGN: APPROVAL_ASSIGNMENT_REASSIGNED,
        APPROVAL_ACTION_RETURN_FOR_REWORK: APPROVAL_ASSIGNMENT_REWORK_REQUESTED,
    }.get(action_type, APPROVAL_ASSIGNMENT_ACTIVE)


def terminal_group_action(action_type: str) -> str | None:
    if action_type in {
        APPROVAL_ACTION_APPROVE,
        APPROVAL_ACTION_DENY,
        APPROVAL_ACTION_REQUEST_CLARIFICATION,
        APPROVAL_ACTION_RETURN_FOR_REWORK,
    }:
        return action_type
    return None


__all__ = [
    "assignment_status_for_action",
    "resolve_group_outcome",
    "terminal_group_action",
]
