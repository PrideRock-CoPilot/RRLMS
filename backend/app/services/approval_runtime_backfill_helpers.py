"""
Breadcrumbs: backend > app > services > approval runtime backfill helpers
Purpose: Convert legacy approval definitions and flat approval rows into native approval runtime state inputs.
Public contract: Exports pure helper functions used by the approval-runtime backfill orchestration and tests.
"""
from __future__ import annotations

from typing import Any

from ..domain.constants import (
    APPROVAL_ACTION_APPROVE,
    APPROVAL_ACTION_DENY,
    APPROVAL_ASSIGNMENT_ACTIVE,
    APPROVAL_ASSIGNMENT_APPROVED,
    APPROVAL_ASSIGNMENT_DENIED,
    APPROVAL_ASSIGNMENT_PENDING,
    APPROVAL_GROUP_ACTIVE,
    APPROVAL_GROUP_APPROVED,
    APPROVAL_GROUP_DENIED,
    APPROVAL_GROUP_PENDING,
)


# Section: legacy approval conversion helpers

def workflow_steps_from_approval_path(
    approval_path: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    steps: list[dict[str, Any]] = []
    for approval in approval_path:
        assignee_name = str(approval.get("approver_name") or "").strip()
        assignee_email = str(approval.get("approver_email") or "").strip()
        assignee_role = str(approval.get("approver_role") or "").strip()
        step_order = int(approval.get("step_order") or len(steps) + 1)
        steps.append(
            {
                "step_order": step_order,
                "step_type": "APPROVAL",
                "step_name": approval.get("step_name") or f"Approval Step {step_order}",
                "assignee_role": assignee_role,
                "assignee_name": assignee_name,
                "assignee_email": assignee_email,
                "is_required": bool(approval.get("is_required", True)),
                "sla_days": int(approval.get("sla_days") or 3),
                "task_description": "",
                "send_email": bool(approval.get("send_email", True)),
                "email_template_id": approval.get("email_template_id") or "TMPL-DEFAULT",
                "depends_on_step": None,
                "auto_complete": False,
                "approval_policy_id": None,
                "group_key": f"legacy-step-{step_order}",
                "group_label": approval.get("step_name") or f"Approval Step {step_order}",
                "approval_mode": "SEQUENTIAL",
                "any_activation_strategy": "ALL_AT_ONCE",
                "minimum_approvals": 1,
                "assignment_targets_json": [
                    {
                        "name": assignee_name,
                        "email": assignee_email,
                        "role": assignee_role,
                        "type": "USER",
                        "is_primary": True,
                    }
                ],
                "delegate_targets_json": [],
                "reminder_delay_days": 0,
                "reminder_delay_unit": "BUSINESS_DAYS",
                "reminder_interval_days": 0,
                "reminder_interval_unit": "BUSINESS_DAYS",
                "escalation_delay_days": 0,
                "escalation_delay_unit": "BUSINESS_DAYS",
                "escalation_targets_json": [],
            }
        )
    return steps


def matching_legacy_approval(
    legacy_approvals: list[dict[str, Any]],
    *,
    step_order: int,
    step_name: str,
) -> dict[str, Any] | None:
    for approval in legacy_approvals:
        if int(approval.get("step_order") or 0) == step_order:
            return approval
    for approval in legacy_approvals:
        if str(approval.get("step_name") or "").strip() == step_name:
            return approval
    return None


def native_state_from_legacy_approval(
    approval: dict[str, Any],
    *,
    current_pending_step_order: int | None,
) -> dict[str, Any]:
    status = str(approval.get("status") or "").strip().upper()
    step_order = int(approval.get("step_order") or 0)
    approved_at = approval.get("approved_at")
    comments = approval.get("comments") or ""

    if status == "APPROVED":
        return {
            "group_status": APPROVAL_GROUP_APPROVED,
            "assignment_status": APPROVAL_ASSIGNMENT_APPROVED,
            "resolved_action": APPROVAL_ACTION_APPROVE,
            "resolved_at": approved_at,
            "resolved_comments": comments,
        }
    if status == "REJECTED":
        return {
            "group_status": APPROVAL_GROUP_DENIED,
            "assignment_status": APPROVAL_ASSIGNMENT_DENIED,
            "resolved_action": APPROVAL_ACTION_DENY,
            "resolved_at": approved_at,
            "resolved_comments": comments,
        }
    if current_pending_step_order is not None and step_order == current_pending_step_order:
        return {
            "group_status": APPROVAL_GROUP_ACTIVE,
            "assignment_status": APPROVAL_ASSIGNMENT_ACTIVE,
            "resolved_action": None,
            "resolved_at": None,
            "resolved_comments": "",
        }
    return {
        "group_status": APPROVAL_GROUP_PENDING,
        "assignment_status": APPROVAL_ASSIGNMENT_PENDING,
        "resolved_action": None,
        "resolved_at": None,
        "resolved_comments": "",
    }


__all__ = [
    "matching_legacy_approval",
    "native_state_from_legacy_approval",
    "workflow_steps_from_approval_path",
]
