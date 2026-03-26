"""
Breadcrumbs: backend > app > services > approval runtime backfill submissions
Purpose: Backfill legacy flat submission approvals into native approval groups, assignments, and actions.
Public contract: Exports submission-runtime backfill helpers used by the approval runtime cutover tooling.
"""
from __future__ import annotations

from typing import Any

from ..repositories.base import utc_now_iso
from .approval_runtime_backfill_helpers import (
    matching_legacy_approval,
    native_state_from_legacy_approval,
    workflow_steps_from_approval_path,
)
from .approval_runtime_models import (
    build_assignment_records,
    build_effective_policy,
    build_group_record,
)


# Section: submission runtime backfill

def backfill_submission_runtime(service, actor, *, apply: bool) -> dict[str, int]:
    changed = 0
    scanned = 0
    default_policy = None
    for submission in service.repository.list_submissions(user_token=actor.user_token):
        scanned += 1
        if service.repository.list_submission_approval_groups(submission["id"], user_token=actor.user_token):
            continue
        legacy_approvals = service.repository.list_submission_approval_backfill_rows(
            submission["id"],
            user_token=actor.user_token,
        )
        if not legacy_approvals:
            continue
        editor = service.repository.get_report_editor(submission["report_id"], user_token=actor.user_token)
        if not editor:
            continue
        workflow_steps = editor.get("workflow_steps") or workflow_steps_from_approval_path(
            editor.get("approval_path") or [],
        )
        approval_steps = [
            step
            for step in workflow_steps
            if str(step.get("step_type") or "").upper() == "APPROVAL"
        ]
        if not approval_steps:
            continue
        changed += 1
        if not apply:
            continue
        if default_policy is None:
            default_policy = service.approval_runtime.ensure_default_policy(actor)
        _apply_submission_runtime_backfill(
            service,
            actor,
            submission,
            approval_steps,
            legacy_approvals,
            default_policy,
        )
    return {"scanned": scanned, "changed": changed}


# Section: persisted record helpers

def _apply_submission_runtime_backfill(
    service,
    actor,
    submission: dict[str, Any],
    approval_steps: list[dict[str, Any]],
    legacy_approvals: list[dict[str, Any]],
    default_policy: dict[str, Any],
) -> None:
    current_pending_order = next(
        (
            int(approval.get("step_order") or 0)
            for approval in legacy_approvals
            if str(approval.get("status") or "").strip().upper() == "PENDING"
        ),
        None,
    )
    for step in approval_steps:
        legacy_approval = matching_legacy_approval(
            legacy_approvals,
            step_order=int(step.get("step_order") or 0),
            step_name=str(step.get("step_name") or ""),
        )
        if not legacy_approval:
            continue
        policy = (
            service.repository.get_approval_policy(
                step.get("approval_policy_id"),
                user_token=actor.user_token,
            )
            if step.get("approval_policy_id")
            else default_policy
        )
        effective_policy = build_effective_policy(step, policy or default_policy)
        state = native_state_from_legacy_approval(
            legacy_approval,
            current_pending_step_order=current_pending_order,
        )
        group_record = build_group_record(
            submission=submission,
            step=step,
            effective_policy=effective_policy,
            actor_name=actor.actor_name,
        )
        group_record["status"] = state["group_status"]
        group_record["activated_at"] = (
            submission.get("created_at") or utc_now_iso()
            if state["group_status"] != "PENDING"
            else None
        )
        group_record["resolved_at"] = state["resolved_at"]
        group_record["resolved_action"] = state["resolved_action"]
        group = service.repository.save_approval_group(group_record, actor)
        assignments = build_assignment_records(
            group=group,
            submission=submission,
            step=step,
            effective_policy=effective_policy,
            actor_name=actor.actor_name,
        )
        for assignment in assignments:
            assignment["group_id"] = group["id"]
        primary_assignment = assignments[0]
        primary_assignment["status"] = state["assignment_status"]
        primary_assignment["activated_at"] = (
            submission.get("created_at") or utc_now_iso()
            if state["assignment_status"] != "PENDING"
            else None
        )
        primary_assignment["resolved_at"] = state["resolved_at"]
        primary_assignment["resolved_action"] = state["resolved_action"]
        primary_assignment["resolved_comments"] = state["resolved_comments"]
        for assignment in assignments:
            saved_assignment = service.repository.save_approval_assignment(assignment, actor)
            _record_assignment_backfill_actions(
                service,
                actor,
                submission_id=submission["id"],
                group_id=group["id"],
                assignment=saved_assignment,
                legacy_approval=legacy_approval if saved_assignment["id"] == primary_assignment["id"] else None,
            )


def _record_assignment_backfill_actions(
    service,
    actor,
    *,
    submission_id: str,
    group_id: str,
    assignment: dict[str, Any],
    legacy_approval: dict[str, Any] | None,
) -> None:
    created_at = legacy_approval.get("approved_at") if legacy_approval else assignment.get("created_at")
    service.repository.add_approval_action(
        {
            "submission_id": submission_id,
            "group_id": group_id,
            "assignment_id": assignment["id"],
            "action_type": "ASSIGNMENT_CREATED",
            "created_at": assignment.get("created_at"),
            "metadata_json": {"status": assignment["status"]},
        },
        actor,
    )
    if assignment["status"] in {"ACTIVE", "APPROVED", "DENIED"}:
        service.repository.add_approval_action(
            {
                "submission_id": submission_id,
                "group_id": group_id,
                "assignment_id": assignment["id"],
                "action_type": "ASSIGNMENT_ACTIVATED",
                "created_at": assignment.get("activated_at") or assignment.get("created_at"),
                "metadata_json": {},
            },
            actor,
        )
    if legacy_approval and assignment.get("resolved_action"):
        service.repository.add_approval_action(
            {
                "submission_id": submission_id,
                "group_id": group_id,
                "assignment_id": assignment["id"],
                "action_type": assignment["resolved_action"],
                "comments": legacy_approval.get("comments") or "",
                "created_at": created_at,
                "metadata_json": {},
            },
            actor,
        )


__all__ = ["backfill_submission_runtime"]
