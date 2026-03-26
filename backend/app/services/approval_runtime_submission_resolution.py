# Breadcrumbs: backend > app > services > approval runtime submission resolution
# Purpose: Keep native approval-group resolution and submission workflow sync out of the public submission-sync facade.
# Public contract: Exports group-resolution helpers used after native approval assignment actions are recorded.
from __future__ import annotations

from ..domain.constants import (
    APPROVAL_ASSIGNMENT_PENDING,
    APPROVAL_GROUP_APPROVED,
    APPROVAL_GROUP_DENIED,
    APPROVAL_GROUP_REWORK_REQUESTED,
    WORKFLOW_CLOSED,
    WORKFLOW_READY_TO_SUBMIT,
)
from ..repositories.base import utc_now_iso
from .approval_runtime_resolution import resolve_group_outcome
from .submission_workflow import progress_workflow, workflow_state_for_step


# Section: approval-runtime group resolution

def apply_group_resolution(
    service,
    submission: dict[str, object],
    group_id: str,
    actor,
    *,
    activate_assignments,
    submission_detail,
    sync_submission_after_group_resolution,
) -> dict[str, object]:
    group = next(
        (
            item
            for item in service.repository.list_submission_approval_groups(
                submission["id"],
                user_token=actor.user_token,
            )
            if item["id"] == group_id
        ),
        None,
    )
    assignments = [
        item
        for item in service.repository.list_submission_approval_assignments(
            submission["id"],
            user_token=actor.user_token,
        )
        if item["group_id"] == group_id
    ]
    if not group:
        return submission_detail(service, submission["id"], actor)
    outcome = resolve_group_outcome(group=group, assignments=assignments)
    group["status"] = outcome["group_status"]
    if outcome["group_status"] in {
        APPROVAL_GROUP_APPROVED,
        APPROVAL_GROUP_DENIED,
        APPROVAL_GROUP_REWORK_REQUESTED,
    }:
        group["resolved_at"] = utc_now_iso()
    service.repository.save_approval_group(group, actor)
    if outcome["cancel_pending"]:
        for item in assignments:
            if item["status"] == APPROVAL_ASSIGNMENT_PENDING:
                item["status"] = "CANCELLED"
                service.repository.save_approval_assignment(item, actor)
    if outcome["activate_indexes"]:
        activate_assignments(
            service,
            submission,
            group,
            [assignments[index] for index in outcome["activate_indexes"]],
            actor,
        )
    if group["status"] == APPROVAL_GROUP_APPROVED and group.get("workflow_step_order"):
        progress_workflow(
            service=service,
            submission_id=submission["id"],
            completed_step_order=group["workflow_step_order"],
            actor=actor,
        )
    sync_submission_after_group_resolution(service, submission, actor)
    return submission_detail(service, submission["id"], actor)


# Section: submission workflow sync

def sync_submission_after_group_resolution(
    service,
    submission: dict[str, object],
    actor,
) -> None:
    groups = service.repository.list_submission_approval_groups(
        submission["id"],
        user_token=actor.user_token,
    )
    if any(group["status"] == APPROVAL_GROUP_DENIED for group in groups):
        submission["workflow_state"] = WORKFLOW_CLOSED
        submission["status"] = "Closed"
    elif groups and all(group["status"] == APPROVAL_GROUP_APPROVED for group in groups):
        submission["workflow_state"] = WORKFLOW_READY_TO_SUBMIT
        submission["status"] = "Ready to Submit"
    else:
        active_group = next(
            (
                group
                for group in groups
                if group["status"] not in {
                    APPROVAL_GROUP_APPROVED,
                    APPROVAL_GROUP_DENIED,
                }
            ),
            None,
        )
        if active_group:
            submission["workflow_state"] = workflow_state_for_step(
                int(active_group.get("workflow_step_order") or 1)
            )
    submission["updated_at"] = utc_now_iso()
    service.repository.save_submission_instance(submission, actor)
