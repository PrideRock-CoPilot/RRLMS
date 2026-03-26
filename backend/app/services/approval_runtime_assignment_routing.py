# Breadcrumbs: backend > app > services > approval runtime assignment routing
# Purpose: Handle escalation, delegation, and reassignment flows outside the public command facade.
# Public contract: Exports routing-command helpers used by approval-runtime assignment orchestration.
from __future__ import annotations

from fastapi import HTTPException

from ..domain.constants import (
    APPROVAL_ACTION_DELEGATE,
    APPROVAL_ACTION_ESCALATE,
    APPROVAL_ACTION_REASSIGN,
    APPROVAL_ACTION_MODE_OVERRIDE,
    APPROVAL_ASSIGNMENT_DELEGATED,
    APPROVAL_ASSIGNMENT_ESCALATED,
    APPROVAL_ASSIGNMENT_REASSIGNED,
    NOTIFICATION_TRIGGER_APPROVAL_ESCALATED,
)
from ..repositories.base import utc_now_iso
from .approval_runtime_action_policy import (
    build_action_metadata,
    ensure_action_mode,
    require_override_reason,
)


# Section: escalation and delegation routing

def escalate_assignment_impl(
    service,
    submission_id: str,
    assignment_id: str,
    payload: dict,
    actor,
    *,
    create_follow_on_assignments,
    is_actionable_assignment,
    load_action_context,
    load_group,
    notification_context,
    submission_detail,
):
    submission, assignment, _ = load_action_context(service, submission_id, assignment_id, actor)
    group = load_group(service, submission_id, assignment, actor)
    if not submission or not assignment or not group:
        return None
    action_mode = ensure_action_mode(
        service,
        submission,
        assignment,
        actor,
        is_actionable_assignment=is_actionable_assignment,
        inactive_detail="Only active approval assignments can be escalated",
    )
    override_reason = require_override_reason(payload, action_mode=action_mode)
    targets = payload.get("targets") or group.get("escalation_targets_json") or []
    if not targets:
        raise HTTPException(
            status_code=409,
            detail="No escalation targets are configured for this approval assignment",
        )
    action_metadata = build_action_metadata(
        service,
        actor,
        assignment,
        action_mode=action_mode,
        override_reason=override_reason,
        metadata={"targets": targets},
    )
    assignment["status"] = APPROVAL_ASSIGNMENT_ESCALATED
    assignment["escalated_at"] = utc_now_iso()
    assignment["escalated_to_json"] = targets
    if action_mode == APPROVAL_ACTION_MODE_OVERRIDE:
        assignment["metadata_json"] = {
            **dict(assignment.get("metadata_json") or {}),
            **action_metadata,
        }
    service.repository.save_approval_assignment(assignment, actor)
    service.repository.add_approval_action(
        {
            "submission_id": submission_id,
            "group_id": assignment["group_id"],
            "assignment_id": assignment_id,
            "action_type": APPROVAL_ACTION_ESCALATE,
            "comments": payload.get("comments") or "",
            "metadata_json": action_metadata,
        },
        actor,
    )
    create_follow_on_assignments(
        service,
        submission_id,
        group,
        assignment,
        targets,
        actor,
        source_label="escalation",
    )
    service.notification_service.queue_events(
        trigger_event=NOTIFICATION_TRIGGER_APPROVAL_ESCALATED,
        entity_type="approval_assignment",
        entity_id=assignment_id,
        actor=actor,
        context=notification_context(submission, assignment),
    )
    return submission_detail(service, submission_id, actor)


def delegate_assignment_impl(
    service,
    submission_id: str,
    assignment_id: str,
    payload: dict,
    actor,
    *,
    create_follow_on_assignments,
    is_actionable_assignment,
    load_action_context,
    load_group,
    submission_detail,
):
    submission, assignment, _ = load_action_context(service, submission_id, assignment_id, actor)
    group = load_group(service, submission_id, assignment, actor)
    if not submission or not assignment or not group:
        return None
    action_mode = ensure_action_mode(
        service,
        submission,
        assignment,
        actor,
        is_actionable_assignment=is_actionable_assignment,
        inactive_detail="Only active approval assignments can be delegated",
    )
    override_reason = require_override_reason(payload, action_mode=action_mode)
    targets = payload.get("targets") or assignment.get("delegate_targets_json") or []
    if not targets:
        raise HTTPException(
            status_code=409,
            detail="No delegate targets were provided for this approval assignment",
        )
    action_metadata = build_action_metadata(
        service,
        actor,
        assignment,
        action_mode=action_mode,
        override_reason=override_reason,
        metadata={"targets": targets},
    )
    assignment["status"] = APPROVAL_ASSIGNMENT_DELEGATED
    assignment["resolved_at"] = utc_now_iso()
    assignment["resolved_action"] = APPROVAL_ACTION_DELEGATE
    if action_mode == APPROVAL_ACTION_MODE_OVERRIDE:
        assignment["metadata_json"] = {
            **dict(assignment.get("metadata_json") or {}),
            **action_metadata,
        }
    service.repository.save_approval_assignment(assignment, actor)
    service.repository.add_approval_action(
        {
            "submission_id": submission_id,
            "group_id": assignment["group_id"],
            "assignment_id": assignment_id,
            "action_type": APPROVAL_ACTION_DELEGATE,
            "comments": payload.get("comments") or "",
            "metadata_json": action_metadata,
        },
        actor,
    )
    create_follow_on_assignments(
        service,
        submission_id,
        group,
        assignment,
        targets,
        actor,
        source_label="delegate",
    )
    return submission_detail(service, submission_id, actor)


# Section: reassignment routing

def reassign_assignment_impl(
    service,
    submission_id: str,
    assignment_id: str,
    payload: dict,
    actor,
    *,
    create_follow_on_assignments,
    is_actionable_assignment,
    load_action_context,
    load_group,
    submission_detail,
):
    submission, assignment, _ = load_action_context(service, submission_id, assignment_id, actor)
    group = load_group(service, submission_id, assignment, actor)
    if not submission or not assignment or not group:
        return None
    action_mode = ensure_action_mode(
        service,
        submission,
        assignment,
        actor,
        is_actionable_assignment=is_actionable_assignment,
        inactive_detail="Only active approval assignments can be reassigned",
    )
    override_reason = require_override_reason(payload, action_mode=action_mode)
    targets = (payload.get("metadata") or {}).get("targets") or payload.get("targets") or []
    if not targets:
        raise HTTPException(
            status_code=409,
            detail="No reassignment targets were provided for this approval assignment",
        )
    action_metadata = build_action_metadata(
        service,
        actor,
        assignment,
        action_mode=action_mode,
        override_reason=override_reason,
        metadata={"targets": targets},
    )
    assignment["status"] = APPROVAL_ASSIGNMENT_REASSIGNED
    assignment["resolved_at"] = utc_now_iso()
    assignment["resolved_action"] = APPROVAL_ACTION_REASSIGN
    assignment["resolved_comments"] = payload.get("comments") or ""
    if action_mode == APPROVAL_ACTION_MODE_OVERRIDE:
        assignment["metadata_json"] = {
            **dict(assignment.get("metadata_json") or {}),
            **action_metadata,
        }
    service.repository.save_approval_assignment(assignment, actor)
    service.repository.add_approval_action(
        {
            "submission_id": submission_id,
            "group_id": assignment["group_id"],
            "assignment_id": assignment_id,
            "action_type": APPROVAL_ACTION_REASSIGN,
            "comments": payload.get("comments") or "",
            "metadata_json": action_metadata,
        },
        actor,
    )
    create_follow_on_assignments(
        service,
        submission_id,
        group,
        assignment,
        targets,
        actor,
        source_label="reassign",
    )
    return submission_detail(service, submission_id, actor)
