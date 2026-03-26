# Breadcrumbs: backend > app > services > approval runtime models
# Purpose: Build effective approval-policy settings plus native group and assignment records for the service layer.
# Public contract: Exports pure approval-runtime helper functions used by orchestration and automation services.
from __future__ import annotations

from datetime import timedelta
from typing import Any
from uuid import uuid4

from ..domain.constants import (
    ANY_ACTIVATION_ALL_AT_ONCE,
    ANY_ACTIVATION_PRIMARY_SUBSET_FIRST,
    APPROVAL_ASSIGNMENT_ACTIVE,
    APPROVAL_ASSIGNMENT_PENDING,
    APPROVAL_GROUP_ACTIVE,
    APPROVAL_GROUP_PENDING,
    APPROVAL_MODE_ALL,
    APPROVAL_MODE_ANY,
    APPROVAL_MODE_SEQUENTIAL,
)
from ..repositories.base import utc_now_iso
from .submission_timeline import parse_date


# Section: approval-runtime builders

def build_effective_policy(step: dict[str, Any], policy: dict[str, Any]) -> dict[str, Any]:
    return {
        "approval_policy_id": policy["id"],
        "approval_mode": step.get("approval_mode") or policy.get("approval_mode") or APPROVAL_MODE_SEQUENTIAL,
        "any_activation_strategy": step.get("any_activation_strategy") or policy.get("any_activation_strategy") or ANY_ACTIVATION_ALL_AT_ONCE,
        "minimum_approvals": int(step.get("minimum_approvals") or policy.get("minimum_approvals") or 1),
        "reminder_delay_days": int(step.get("reminder_delay_days") or policy.get("reminder_delay_days") or 0),
        "reminder_delay_unit": step.get("reminder_delay_unit") or policy.get("reminder_delay_unit") or "BUSINESS_DAYS",
        "reminder_interval_days": int(step.get("reminder_interval_days") or policy.get("reminder_interval_days") or 0),
        "reminder_interval_unit": step.get("reminder_interval_unit") or policy.get("reminder_interval_unit") or "BUSINESS_DAYS",
        "escalation_delay_days": int(step.get("escalation_delay_days") or policy.get("escalation_delay_days") or 0),
        "escalation_delay_unit": step.get("escalation_delay_unit") or policy.get("escalation_delay_unit") or "BUSINESS_DAYS",
        "escalation_targets_json": step.get("escalation_targets_json") or policy.get("escalation_targets_json") or [],
        "default_delegate_targets_json": step.get("delegate_targets_json") or policy.get("default_delegate_targets_json") or [],
    }


def assignment_targets_for_step(step: dict[str, Any]) -> list[dict[str, Any]]:
    targets = step.get("assignment_targets_json")
    if isinstance(targets, list) and targets:
        return [dict(target) for target in targets if isinstance(target, dict)]
    return [
        {
            "name": step.get("assignee_name") or "",
            "email": step.get("assignee_email") or "",
            "role": step.get("assignee_role") or "",
            "type": "USER",
            "is_primary": True,
        }
    ]


def assignment_due_at(submission: dict[str, Any], step: dict[str, Any]) -> str | None:
    due_to_state = submission.get("due_to_state")
    if not due_to_state:
        return None
    return (parse_date(str(due_to_state)) - timedelta(days=int(step.get("sla_days") or 0))).isoformat()


def build_group_record(
    *,
    submission: dict[str, Any],
    step: dict[str, Any],
    effective_policy: dict[str, Any],
    actor_name: str,
) -> dict[str, Any]:
    return {
        "id": f"apgrp-{uuid4().hex[:10]}",
        "submission_id": submission["id"],
        "workflow_step_order": int(step.get("step_order") or 0),
        "workflow_step_name": step.get("step_name") or "Approval",
        "group_key": step.get("group_key") or f"step-{step.get('step_order')}",
        "group_label": step.get("group_label") or step.get("step_name") or "Approval",
        "approval_policy_id": effective_policy["approval_policy_id"],
        "approval_mode": effective_policy["approval_mode"],
        "any_activation_strategy": effective_policy["any_activation_strategy"],
        "minimum_approvals": max(1, effective_policy["minimum_approvals"]),
        "status": APPROVAL_GROUP_ACTIVE
        if has_active_assignments(effective_policy, assignment_targets_for_step(step))
        else APPROVAL_GROUP_PENDING,
        "due_at": assignment_due_at(submission, step),
        "activated_at": None,
        "resolved_at": None,
        "resolved_action": None,
        "escalation_targets_json": effective_policy["escalation_targets_json"],
        "metadata_json": {
            "review_template_id": step.get("email_template_id"),
            "reminder_delay_days": effective_policy["reminder_delay_days"],
            "reminder_delay_unit": effective_policy["reminder_delay_unit"],
            "reminder_interval_days": effective_policy["reminder_interval_days"],
            "reminder_interval_unit": effective_policy["reminder_interval_unit"],
            "escalation_delay_days": effective_policy["escalation_delay_days"],
            "escalation_delay_unit": effective_policy["escalation_delay_unit"],
        },
        "created_by": actor_name,
        "is_active": 1,
    }


def build_assignment_records(
    *,
    group: dict[str, Any],
    submission: dict[str, Any],
    step: dict[str, Any],
    effective_policy: dict[str, Any],
    actor_name: str,
) -> list[dict[str, Any]]:
    targets = assignment_targets_for_step(step)
    active_indexes = _active_assignment_indexes(effective_policy, targets)
    due_at = group.get("due_at")
    records: list[dict[str, Any]] = []
    for index, target in enumerate(targets):
        is_active_assignment = index in active_indexes
        records.append(
            {
                "id": f"apasg-{uuid4().hex[:10]}",
                "group_id": group["id"],
                "submission_id": submission["id"],
                "workflow_step_order": group["workflow_step_order"],
                "workflow_step_name": group["workflow_step_name"],
                "assignment_order": index + 1,
                "assignee_name": target.get("name") or "",
                "assignee_email": target.get("email"),
                "assignee_role": target.get("role") or "",
                "assignee_type": target.get("type") or "USER",
                "assignment_target_json": target,
                "is_primary": 1 if bool(target.get("is_primary")) else 0,
                "status": APPROVAL_ASSIGNMENT_ACTIVE if is_active_assignment else APPROVAL_ASSIGNMENT_PENDING,
                "due_at": due_at,
                "activated_at": utc_now_iso() if is_active_assignment else None,
                "resolved_at": None,
                "resolved_action": None,
                "resolved_comments": "",
                "reminder_count": 0,
                "last_reminded_at": None,
                "escalated_at": None,
                "escalated_to_json": [],
                "delegated_from_assignment_id": None,
                "delegate_targets_json": effective_policy["default_delegate_targets_json"],
                "review_template_id": step.get("email_template_id"),
                "review_link_token_id": None,
                "metadata_json": {
                    "send_email": bool(step.get("send_email", True)),
                    "group_key": group["group_key"],
                },
                "created_by": actor_name,
                "is_active": 1,
            }
        )
    return records


def has_active_assignments(effective_policy: dict[str, Any], targets: list[dict[str, Any]]) -> bool:
    return bool(_active_assignment_indexes(effective_policy, targets))


def _active_assignment_indexes(
    effective_policy: dict[str, Any],
    targets: list[dict[str, Any]],
) -> set[int]:
    if not targets:
        return set()
    mode = effective_policy["approval_mode"]
    if mode == APPROVAL_MODE_ALL:
        return set(range(len(targets)))
    if mode == APPROVAL_MODE_ANY:
        if effective_policy["any_activation_strategy"] == ANY_ACTIVATION_PRIMARY_SUBSET_FIRST:
            primary_indexes = {
                index
                for index, target in enumerate(targets)
                if bool(target.get("is_primary"))
            }
            return primary_indexes or {0}
        return set(range(len(targets)))
    if mode == APPROVAL_MODE_SEQUENTIAL:
        return {0}
    return {0}


__all__ = [
    "assignment_targets_for_step",
    "build_assignment_records",
    "build_effective_policy",
    "build_group_record",
]
