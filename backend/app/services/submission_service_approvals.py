# Breadcrumbs: backend > app > services > submission service approvals
# Purpose: Own approval decision helpers for the submission service layer.
# Public contract: Exports approval-action helpers used by the submission service facade.
from __future__ import annotations

from typing import Any

from fastapi import HTTPException

from ..domain.constants import (
    APPROVAL_APPROVED,
    APPROVAL_PENDING,
    APPROVAL_REJECTED,
    NOTIFICATION_TRIGGER_APPROVAL_NEEDED,
    NOTIFICATION_TRIGGER_APPROVAL_RECORDED,
    WORKFLOW_CLOSED,
    WORKFLOW_READY_TO_SUBMIT,
)
from ..lib.auth import ActorContext
from ..repositories.base import utc_now_iso
from .submission_workflow import progress_workflow, workflow_state_for_step


def apply_approval_action(
    service,
    submission_id: str,
    approval_id: str,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any] | None:
    submission = service.repository.get_submission_instance(submission_id, user_token=actor.user_token)
    approval = service.repository.get_submission_approval(submission_id, approval_id, user_token=actor.user_token)
    if not submission or not approval:
        return None
    approvals = service.repository.list_submission_approvals(submission_id, user_token=actor.user_token)
    service.authorization_service.ensure_submission_visible(actor, submission, approval_steps=approvals)
    current_pending = next((item for item in approvals if item["status"] == APPROVAL_PENDING), None)
    if not current_pending or current_pending["id"] != approval_id:
        raise HTTPException(status_code=409, detail="Only the current approval step can be actioned")
    if approval["status"] != APPROVAL_PENDING:
        raise HTTPException(status_code=409, detail="Approval step has already been actioned")
    service.authorization_service.ensure_submission_approval_access(actor, submission, approval)
    decision = payload.get("decision", APPROVAL_APPROVED)
    approval["status"] = decision
    approval["approved_at"] = utc_now_iso()
    approval["comments"] = payload.get("comments", "")
    service.repository.save_submission_approval(approval, actor)
    if decision == APPROVAL_APPROVED and approval.get("step_order") is not None:
        progress_workflow(service=service, submission_id=submission_id, completed_step_order=approval["step_order"], actor=actor)
    approvals = service.repository.list_submission_approvals(submission_id, user_token=actor.user_token)
    _update_submission_after_approval(submission, approvals)
    submission["updated_at"] = utc_now_iso()
    service.repository.save_submission_instance(submission, actor)
    service.repository.add_submission_activity(submission_id, "Approval Step Completed", actor.actor_name, f"{decision}: {approval['step_name']}", user_token=actor.user_token)
    service.repository._create_audit_event("submission_instance", submission_id, "STATE_TRANSITION", actor, changes=payload)
    service.notification_service.queue_events(
        trigger_event=NOTIFICATION_TRIGGER_APPROVAL_RECORDED,
        entity_type="submission_approval",
        entity_id=approval_id,
        actor=actor,
        context={
            "report_name": submission["report_name"],
            "submission_id": submission["submission_id"],
            "approver_name": approval["approver_name"],
            "approval_step": approval["step_name"],
            "decision": decision,
        },
    )
    next_pending = next((item for item in approvals if item["status"] == APPROVAL_PENDING), None)
    if next_pending:
        service.notification_service.queue_events(
            trigger_event=NOTIFICATION_TRIGGER_APPROVAL_NEEDED,
            entity_type="submission_approval",
            entity_id=next_pending["id"],
            actor=actor,
            context={
                "report_name": submission["report_name"],
                "submission_id": submission["submission_id"],
                "approver_name": next_pending["approver_name"],
                "approval_step": next_pending["step_name"],
            },
        )
    return service.get_submission_detail(submission_id, actor)


def _update_submission_after_approval(submission: dict[str, Any], approvals: list[dict[str, Any]]) -> None:
    if any(item["status"] != APPROVAL_APPROVED for item in approvals):
        if any(item["status"] == APPROVAL_REJECTED for item in approvals):
            submission["workflow_state"] = WORKFLOW_CLOSED
            submission["status"] = "Closed"
            return
        next_pending = next((item for item in approvals if item["status"] == APPROVAL_PENDING), None)
        if next_pending:
            submission["workflow_state"] = workflow_state_for_step(int(next_pending.get("step_order") or 1))
        return
    submission["workflow_state"] = WORKFLOW_READY_TO_SUBMIT
    submission["status"] = "Ready to Submit"


__all__ = ["apply_approval_action"]
