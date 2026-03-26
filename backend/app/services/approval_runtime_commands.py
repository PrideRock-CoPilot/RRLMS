# Breadcrumbs: backend > app > services > approval runtime commands
# Purpose: Handle native approval-runtime command orchestration outside the stable service facade.
# Public contract: Exports approval-runtime command helpers used by ApprovalRuntimeService and automation flows.
from __future__ import annotations

from typing import Any

from .approval_runtime_command_actions import (
    apply_assignment_action_impl,
    remind_assignment_impl,
)
from .approval_runtime_assignment_routing import (
    delegate_assignment_impl,
    escalate_assignment_impl,
    reassign_assignment_impl,
)
from .approval_runtime_command_context import load_action_context, load_group
from .approval_runtime_command_instantiation import (
    ensure_default_policy_impl,
    instantiate_initial_groups_impl,
    instantiate_workflow_step_impl,
)
from .approval_runtime_projection import is_actionable_assignment
from .approval_runtime_resolution import assignment_status_for_action
from .approval_runtime_submission_sync import (
    apply_group_resolution,
    create_follow_on_assignments,
    notification_context,
    submission_detail,
)


# Section: approval-runtime command facade

def ensure_default_policy(service, actor) -> dict[str, Any]:
    return ensure_default_policy_impl(service, actor)


def instantiate_initial_groups(
    service,
    submission: dict[str, Any],
    report_editor: dict[str, Any],
    actor,
) -> None:
    instantiate_initial_groups_impl(
        service,
        submission,
        report_editor,
        actor,
        instantiate_workflow_step=instantiate_workflow_step,
    )


def instantiate_workflow_step(
    service,
    submission: dict[str, Any],
    step: dict[str, Any],
    actor,
) -> list[dict[str, Any]]:
    from .approval_runtime_submission_sync import activate_assignments

    return instantiate_workflow_step_impl(
        service,
        submission,
        step,
        actor,
        activate_assignments=activate_assignments,
        ensure_default_policy=ensure_default_policy,
    )


def apply_assignment_action(
    service,
    submission_id: str,
    assignment_id: str,
    payload: dict[str, Any],
    actor,
) -> dict[str, Any] | None:
    return apply_assignment_action_impl(
        service,
        submission_id,
        assignment_id,
        payload,
        actor,
        apply_group_resolution=apply_group_resolution,
        assignment_status_for_action=assignment_status_for_action,
        delegate_assignment=delegate_assignment,
        escalate_assignment=escalate_assignment,
        is_actionable_assignment=is_actionable_assignment,
        load_action_context=load_action_context,
        notification_context=notification_context,
        reassign_assignment=reassign_assignment,
        remind_assignment=remind_assignment,
        submission_detail=submission_detail,
    )


def remind_assignment(
    service,
    submission_id: str,
    assignment_id: str,
    actor,
) -> dict[str, Any] | None:
    return remind_assignment_impl(
        service,
        submission_id,
        assignment_id,
        actor,
        is_actionable_assignment=is_actionable_assignment,
        load_action_context=load_action_context,
        notification_context=notification_context,
        submission_detail=submission_detail,
    )


def escalate_assignment(
    service,
    submission_id: str,
    assignment_id: str,
    payload: dict[str, Any],
    actor,
) -> dict[str, Any] | None:
    return escalate_assignment_impl(
        service,
        submission_id,
        assignment_id,
        payload,
        actor,
        create_follow_on_assignments=create_follow_on_assignments,
        is_actionable_assignment=is_actionable_assignment,
        load_action_context=load_action_context,
        load_group=load_group,
        notification_context=notification_context,
        submission_detail=submission_detail,
    )


def delegate_assignment(
    service,
    submission_id: str,
    assignment_id: str,
    payload: dict[str, Any],
    actor,
) -> dict[str, Any] | None:
    return delegate_assignment_impl(
        service,
        submission_id,
        assignment_id,
        payload,
        actor,
        create_follow_on_assignments=create_follow_on_assignments,
        is_actionable_assignment=is_actionable_assignment,
        load_action_context=load_action_context,
        load_group=load_group,
        submission_detail=submission_detail,
    )


def reassign_assignment(
    service,
    submission_id: str,
    assignment_id: str,
    payload: dict[str, Any],
    actor,
) -> dict[str, Any] | None:
    return reassign_assignment_impl(
        service,
        submission_id,
        assignment_id,
        payload,
        actor,
        create_follow_on_assignments=create_follow_on_assignments,
        is_actionable_assignment=is_actionable_assignment,
        load_action_context=load_action_context,
        load_group=load_group,
        submission_detail=submission_detail,
    )


__all__ = [
    "apply_assignment_action",
    "delegate_assignment",
    "ensure_default_policy",
    "escalate_assignment",
    "instantiate_initial_groups",
    "instantiate_workflow_step",
    "reassign_assignment",
    "remind_assignment",
]
