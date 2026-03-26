"""
Breadcrumbs: backend > app > services > submission detail permissions
Purpose: Decorate submission-detail approval assignments with actor-specific action capabilities for the frontend.
Public contract: Exports detail-permission helpers used by submission detail reads and approval mutation responses.
"""
from __future__ import annotations

from typing import Any

from ..domain.constants import APPROVAL_ACTION_MODE_NONE, APPROVAL_ACTION_MODE_OVERRIDE
from .approval_runtime_projection import is_actionable_assignment


# Section: submission-detail permission decoration

def decorate_submission_detail_permissions(
    service,
    detail: dict[str, Any],
    actor,
) -> dict[str, Any]:
    submission = detail.get("submission")
    if not submission:
        return detail

    approval_assignments = []
    for assignment in detail.get("approval_assignments", []):
        action_mode = service.authorization_service.submission_approval_action_mode(
            actor,
            submission,
            assignment,
        )
        assignment_record = dict(assignment)
        assignment_record["action_mode"] = action_mode
        assignment_record["can_take_action"] = action_mode != APPROVAL_ACTION_MODE_NONE
        assignment_record["can_override"] = action_mode == APPROVAL_ACTION_MODE_OVERRIDE
        assignment_record["requires_override_reason"] = (
            action_mode == APPROVAL_ACTION_MODE_OVERRIDE
        )
        assignment_record["can_send_reminder"] = bool(
            is_actionable_assignment(assignment_record)
            and action_mode != APPROVAL_ACTION_MODE_NONE
        )
        approval_assignments.append(assignment_record)

    return {
        **detail,
        "approval_assignments": approval_assignments,
    }

