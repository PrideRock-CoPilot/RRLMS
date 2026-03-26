# Breadcrumbs: backend > app > services > approval runtime command instantiation
# Purpose: Instantiate native approval groups and assignments outside the public command facade.
# Public contract: Exports workflow-step instantiation helpers used by approval-runtime command orchestration.
from __future__ import annotations

from typing import Any

from ..domain.constants import (
    APPROVAL_ACTION_ASSIGNMENT_CREATED,
    APPROVAL_ASSIGNMENT_ACTIVE,
)
from .approval_runtime_models import (
    build_assignment_records,
    build_effective_policy,
    build_group_record,
)


# Section: approval-policy defaults

def ensure_default_policy_impl(service, actor) -> dict[str, Any]:
    policies = service.repository.list_approval_policies(user_token=actor.user_token)
    if policies:
        return policies[0]
    return service.repository.save_approval_policy(
        {
            "id": "POLICY-DEFAULT",
            "code": "POLICY_DEFAULT",
            "name": "Default Sequential Approval",
            "description": "Default sequential review policy used when a workflow step does not specify a custom policy.",
            "approval_mode": "SEQUENTIAL",
            "any_activation_strategy": "ALL_AT_ONCE",
            "minimum_approvals": 1,
            "reminder_delay_days": 2,
            "reminder_interval_days": 2,
            "escalation_delay_days": 5,
            "reminder_delay_unit": "BUSINESS_DAYS",
            "reminder_interval_unit": "BUSINESS_DAYS",
            "escalation_delay_unit": "BUSINESS_DAYS",
            "escalation_targets_json": [],
            "default_delegate_targets_json": [],
        },
        actor,
        policy_id="POLICY-DEFAULT",
    )


# Section: workflow-step instantiation

def instantiate_initial_groups_impl(
    service,
    submission: dict[str, Any],
    report_editor: dict[str, Any],
    actor,
    *,
    instantiate_workflow_step,
) -> None:
    for step in report_editor.get("workflow_steps", []):
        if step.get("step_type") == "APPROVAL" and not step.get("depends_on_step"):
            instantiate_workflow_step(service, submission, step, actor)


def instantiate_workflow_step_impl(
    service,
    submission: dict[str, Any],
    step: dict[str, Any],
    actor,
    *,
    activate_assignments,
    ensure_default_policy,
) -> list[dict[str, Any]]:
    existing = service.repository.list_submission_approval_groups(
        submission["id"],
        user_token=actor.user_token,
    )
    if any(group["workflow_step_order"] == int(step.get("step_order") or 0) for group in existing):
        return []
    policy = (
        service.repository.get_approval_policy(
            step.get("approval_policy_id"),
            user_token=actor.user_token,
        )
        if step.get("approval_policy_id")
        else None
    )
    effective_policy = build_effective_policy(
        step,
        policy or ensure_default_policy(service, actor),
    )
    group_record = build_group_record(
        submission=submission,
        step=step,
        effective_policy=effective_policy,
        actor_name=actor.actor_name,
    )
    group = service.repository.create_approval_group(group_record, actor)
    assignments = [
        service.repository.create_approval_assignment(record, actor)
        for record in build_assignment_records(
            group=group,
            submission=submission,
            step=step,
            effective_policy=effective_policy,
            actor_name=actor.actor_name,
        )
    ]
    for assignment in assignments:
        service.repository.add_approval_action(
            {
                "submission_id": submission["id"],
                "group_id": group["id"],
                "assignment_id": assignment["id"],
                "action_type": APPROVAL_ACTION_ASSIGNMENT_CREATED,
                "metadata_json": {"status": assignment["status"]},
            },
            actor,
        )
    active_assignments = [
        assignment
        for assignment in assignments
        if assignment["status"] == APPROVAL_ASSIGNMENT_ACTIVE
    ]
    activate_assignments(service, submission, group, active_assignments, actor)
    return assignments
