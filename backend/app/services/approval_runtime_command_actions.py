# Breadcrumbs: backend > app > services > approval runtime command actions
# Purpose: Keep direct approval assignment action and reminder implementations out of the public command facade.
# Public contract: Exports focused action-command helpers used by approval_runtime_commands.
from __future__ import annotations

from fastapi import HTTPException

from ..domain.constants import (
    APPROVAL_ACTION_ESCALATE,
    APPROVAL_ACTION_MODE_OVERRIDE,
    APPROVAL_ACTION_NOTE_ISSUE,
    APPROVAL_ACTION_REASSIGN,
    APPROVAL_ACTION_REMIND,
    NOTIFICATION_TRIGGER_APPROVAL_RECORDED,
    NOTIFICATION_TRIGGER_APPROVAL_REMINDER,
)
from ..repositories.base import utc_now_iso
from .approval_runtime_action_policy import (
    build_action_metadata,
    ensure_action_mode,
    require_override_reason,
)


# Section: approval-runtime action commands

def apply_assignment_action_impl(
    service,
    submission_id: str,
    assignment_id: str,
    payload: dict,
    actor,
    *,
    apply_group_resolution,
    assignment_status_for_action,
    delegate_assignment,
    escalate_assignment,
    is_actionable_assignment,
    load_action_context,
    notification_context,
    reassign_assignment,
    remind_assignment,
    submission_detail,
):
    submission, assignment, _ = load_action_context(
        service,
        submission_id,
        assignment_id,
        actor,
    )
    if not submission or not assignment:
        return None
    action_mode = ensure_action_mode(
        service,
        submission,
        assignment,
        actor,
        is_actionable_assignment=is_actionable_assignment,
        inactive_detail="Only active approval assignments can be actioned",
    )
    override_reason = require_override_reason(payload, action_mode=action_mode)
    action_type = str(payload.get("action") or "").strip().upper()
    if action_type == APPROVAL_ACTION_REMIND:
        return remind_assignment(service, submission_id, assignment_id, actor)
    if action_type == APPROVAL_ACTION_ESCALATE:
        return escalate_assignment(service, submission_id, assignment_id, payload, actor)
    if action_type == "DELEGATE":
        return delegate_assignment(service, submission_id, assignment_id, payload, actor)
    if action_type == APPROVAL_ACTION_REASSIGN:
        return reassign_assignment(service, submission_id, assignment_id, payload, actor)
    action_metadata = build_action_metadata(
        service,
        actor,
        assignment,
        action_mode=action_mode,
        override_reason=override_reason,
        metadata=payload.get("metadata") or {},
    )
    if action_type == APPROVAL_ACTION_NOTE_ISSUE:
        service.repository.add_approval_action(
            {
                "submission_id": submission_id,
                "group_id": assignment["group_id"],
                "assignment_id": assignment_id,
                "action_type": action_type,
                "comments": payload.get("comments") or "",
                "metadata_json": action_metadata,
            },
            actor,
        )
        return submission_detail(service, submission_id, actor)
    assignment["status"] = assignment_status_for_action(action_type)
    assignment["resolved_at"] = utc_now_iso()
    assignment["resolved_action"] = action_type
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
            "action_type": action_type,
            "comments": payload.get("comments") or "",
            "metadata_json": action_metadata,
        },
        actor,
    )
    service.notification_service.queue_events(
        trigger_event=NOTIFICATION_TRIGGER_APPROVAL_RECORDED,
        entity_type="approval_assignment",
        entity_id=assignment_id,
        actor=actor,
        context=notification_context(submission, assignment, action_type=action_type),
    )
    return apply_group_resolution(service, submission, assignment["group_id"], actor)


def remind_assignment_impl(
    service,
    submission_id: str,
    assignment_id: str,
    actor,
    *,
    is_actionable_assignment,
    load_action_context,
    notification_context,
    submission_detail,
):
    submission, assignment, _ = load_action_context(
        service,
        submission_id,
        assignment_id,
        actor,
    )
    if not submission or not assignment:
        return None
    if not is_actionable_assignment(assignment):
        raise HTTPException(
            status_code=409,
            detail="Only active approval assignments can be reminded",
        )
    assignment["reminder_count"] = int(assignment.get("reminder_count") or 0) + 1
    assignment["last_reminded_at"] = utc_now_iso()
    service.repository.save_approval_assignment(assignment, actor)
    service.repository.add_approval_action(
        {
            "submission_id": submission_id,
            "group_id": assignment["group_id"],
            "assignment_id": assignment_id,
            "action_type": APPROVAL_ACTION_REMIND,
            "metadata_json": {"reminder_count": assignment["reminder_count"]},
        },
        actor,
    )
    service.notification_service.queue_events(
        trigger_event=NOTIFICATION_TRIGGER_APPROVAL_REMINDER,
        entity_type="approval_assignment",
        entity_id=assignment_id,
        actor=actor,
        context=notification_context(submission, assignment),
    )
    return submission_detail(service, submission_id, actor)
