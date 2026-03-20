# Breadcrumbs: backend > app > services > submission service lifecycle
# Purpose: Own submission lifecycle action helpers for the service layer.
# Public contract: Exports submission lifecycle helpers used by the submission service facade.
from __future__ import annotations

from typing import Any

from ..domain.constants import (
    ROLE_MANAGER,
    SUBMISSION_ACTION_ACCEPTED_BY_STATE,
    SUBMISSION_ACTION_CLOSE,
    SUBMISSION_ACTION_EXTENSION_APPROVED,
    SUBMISSION_ACTION_EXTENSION_REQUESTED,
    SUBMISSION_ACTION_RESUBMISSION_CREATED,
    SUBMISSION_ACTION_RETURNED_BY_STATE,
    SUBMISSION_ACTION_SANCTION_RECORDED,
    SUBMISSION_ACTION_SUBMITTED_TO_STATE,
    WORKFLOW_ACCEPTED_BY_STATE,
    WORKFLOW_CLOSED,
    WORKFLOW_RETURNED_BY_STATE,
    WORKFLOW_SUBMITTED_TO_STATE,
)
from ..lib.auth import ActorContext
from ..repositories.base import utc_now_iso
from .submission_service_packages import submission_action_title
from .submission_service_start import create_resubmission, update_submission_due_dates
from .submission_timeline import utc_today


def apply_submission_action(
    service,
    submission_id: str,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any] | None:
    submission = service.repository.get_submission_instance(submission_id, user_token=actor.user_token)
    if not submission:
        return None
    service.authorization_service.ensure_submission_action_access(actor, submission, minimum_role=ROLE_MANAGER)
    action = str(payload.get("action") or "")
    action_payload = dict(payload)
    metadata = dict(action_payload.get("metadata") or {})
    effective_date = str(action_payload.get("effective_date") or utc_today().isoformat())
    if action in {SUBMISSION_ACTION_EXTENSION_REQUESTED, SUBMISSION_ACTION_EXTENSION_APPROVED}:
        due_date = metadata.get("new_due_to_state") or action_payload.get("effective_date")
        if due_date:
            update_submission_due_dates(service, submission, str(due_date), actor)
            metadata["new_due_to_state"] = str(due_date)
    elif action == SUBMISSION_ACTION_SUBMITTED_TO_STATE:
        _save_submission_state(service, submission, actor, WORKFLOW_SUBMITTED_TO_STATE, "Submitted to State", submitted_date=effective_date)
        metadata.setdefault("submitted_to_state_at", effective_date)
    elif action == SUBMISSION_ACTION_RETURNED_BY_STATE:
        _save_submission_state(service, submission, actor, WORKFLOW_RETURNED_BY_STATE, "Returned by State")
        metadata.setdefault("returned_by_state_at", effective_date)
    elif action == SUBMISSION_ACTION_ACCEPTED_BY_STATE:
        _save_submission_state(service, submission, actor, WORKFLOW_ACCEPTED_BY_STATE, "Completed", submitted_date=submission.get("submitted_date") or effective_date)
        metadata.setdefault("accepted_by_state_at", effective_date)
    elif action == SUBMISSION_ACTION_CLOSE:
        _save_submission_state(service, submission, actor, WORKFLOW_CLOSED, "Closed")
    elif action == SUBMISSION_ACTION_SANCTION_RECORDED:
        service.repository.add_submission_activity(submission_id, "Sanction Recorded", actor.actor_name, action_payload.get("comments") or action_payload.get("reason") or "Sanction recorded", user_token=actor.user_token)
    elif action == SUBMISSION_ACTION_RESUBMISSION_CREATED:
        resubmission = create_resubmission(service, submission, action_payload, actor)
        if resubmission:
            metadata["related_submission_id"] = resubmission["submission"]["id"]
            metadata["related_submission_display_id"] = resubmission["submission"]["submission_id"]
    action_payload["metadata"] = metadata
    service.repository.record_submission_action(submission_id, action_payload, actor)
    service.repository.add_submission_activity(
        submission_id,
        submission_action_title(action),
        actor.actor_name,
        action_payload.get("comments") or action_payload.get("reason") or action,
        user_token=actor.user_token,
    )
    return service.get_submission_detail(submission_id, actor)


def _save_submission_state(
    service,
    submission: dict[str, Any],
    actor: ActorContext,
    workflow_state: str,
    status: str,
    *,
    submitted_date: str | None = None,
) -> None:
    submission["workflow_state"] = workflow_state
    submission["status"] = status
    if submitted_date is not None:
        submission["submitted_date"] = submitted_date
    submission["updated_at"] = utc_now_iso()
    service.repository.save_submission_instance(submission, actor)


__all__ = ["apply_submission_action"]
