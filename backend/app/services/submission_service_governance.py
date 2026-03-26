# Breadcrumbs: backend > app > services > submission service governance
# Purpose: Own submission governance workflows for attestations, external events, evidence, and corrective actions.
# Public contract: Exports submission governance helpers used by the submission service facade.
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from ..domain.constants import (
    ATTESTATION_STATUS_BYPASSED_DUE_TO_DEADLINE,
    ATTESTATION_STATUS_PENDING,
    EXTERNAL_EVENT_ACCEPTED_FINAL,
    EXTERNAL_EVENT_BUSINESS_RETURNED,
    EXTERNAL_EVENT_DEFAULT_OR_PENALTY,
    EXTERNAL_EVENT_RESUBMISSION_REQUIRED,
    EXTERNAL_EVENT_SUBMITTED,
    EXTERNAL_EVENT_TECHNICAL_ACCEPTED,
    EXTERNAL_EVENT_TECHNICAL_REJECTED,
    NOTIFICATION_TRIGGER_ATTESTATION_OVERDUE,
    NOTIFICATION_TRIGGER_CORRECTIVE_ACTION_OVERDUE,
    ROLE_ANALYST,
    ROLE_MANAGER,
)
from ..lib.auth import ActorContext
from ..lib.url_validation import validate_artifact_url
from .submission_service_packages import require_visible_submission_record


def add_submission_attestation(service, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
    submission = require_visible_submission_record(service, submission_id, actor)
    service.authorization_service.ensure_submission_action_access(actor, submission, minimum_role=ROLE_MANAGER)
    service.repository.add_submission_attestation(submission_id, payload, actor)
    return service.get_submission_detail(submission_id, actor)


def update_submission_attestation(
    service,
    submission_id: str,
    attestation_id: str,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any] | None:
    submission = require_visible_submission_record(service, submission_id, actor)
    service.authorization_service.ensure_submission_action_access(actor, submission, minimum_role=ROLE_MANAGER)
    updated = service.repository.update_submission_attestation(submission_id, attestation_id, payload, actor)
    if updated is None:
        return None
    return service.get_submission_detail(submission_id, actor)


def add_submission_external_event(service, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
    submission = require_visible_submission_record(service, submission_id, actor)
    service.authorization_service.ensure_submission_action_access(actor, submission, minimum_role=ROLE_ANALYST)
    _validate_external_event_stage(
        existing_events=service.repository.list_submission_external_events(
            submission_id,
            user_token=actor.user_token,
        ),
        new_stage=str(payload.get("stage") or ""),
    )
    service.repository.add_submission_external_event(submission_id, payload, actor)
    return service.get_submission_detail(submission_id, actor)


def add_submission_evidence(service, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
    submission = require_visible_submission_record(service, submission_id, actor)
    service.authorization_service.ensure_submission_action_access(actor, submission, minimum_role=ROLE_ANALYST)
    validate_artifact_url(str(payload.get("reference_url") or ""))
    service.repository.add_submission_evidence(submission_id, payload, actor)
    return service.get_submission_detail(submission_id, actor)


def add_submission_corrective_action(service, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
    submission = require_visible_submission_record(service, submission_id, actor)
    service.authorization_service.ensure_submission_action_access(actor, submission, minimum_role=ROLE_MANAGER)
    service.repository.add_submission_corrective_action(submission_id, payload, actor)
    return service.get_submission_detail(submission_id, actor)


def update_submission_corrective_action(
    service,
    submission_id: str,
    corrective_action_id: str,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any] | None:
    submission = require_visible_submission_record(service, submission_id, actor)
    service.authorization_service.ensure_submission_action_access(actor, submission, minimum_role=ROLE_MANAGER)
    updated = service.repository.update_submission_corrective_action(
        submission_id,
        corrective_action_id,
        payload,
        actor,
    )
    if updated is None:
        return None
    return service.get_submission_detail(submission_id, actor)


def run_governance_scan(service, actor: ActorContext) -> dict[str, int]:
    pending_attestations = service.repository.list_active_submission_attestations(user_token=actor.user_token)
    open_corrective_actions = service.repository.list_active_submission_corrective_actions(user_token=actor.user_token)
    bypassed_attestations = 0
    overdue_corrective_actions = 0
    for attestation in pending_attestations:
        if str(attestation.get("status") or "").strip().upper() != ATTESTATION_STATUS_PENDING:
            continue
        due_at = _parse_deadline(attestation.get("due_at"))
        if due_at is None or due_at >= datetime.now(timezone.utc):
            continue
        service.repository.update_submission_attestation(
            str(attestation.get("submission_id") or ""),
            str(attestation.get("id") or ""),
            {
                "status": ATTESTATION_STATUS_BYPASSED_DUE_TO_DEADLINE,
                "comments": attestation.get("comments") or "",
                "bypass_reason": "Automatically bypassed after deadline elapsed.",
            },
            actor,
        )
        submission = service.repository.get_submission_instance(
            str(attestation.get("submission_id") or ""),
            user_token=actor.user_token,
        ) or {}
        service.notification_service.queue_events(
            trigger_event=NOTIFICATION_TRIGGER_ATTESTATION_OVERDUE,
            entity_type="submission_attestation",
            entity_id=str(attestation.get("id") or ""),
            actor=actor,
            context={
                "submission_id": submission.get("submission_id"),
                "report_name": submission.get("report_name"),
                "attestation_type": attestation.get("attestation_type"),
                "requested_from": attestation.get("requested_from"),
                "due_at": attestation.get("due_at"),
            },
        )
        bypassed_attestations += 1
    for corrective_action in open_corrective_actions:
        if corrective_action.get("closed_at"):
            continue
        due_at = _parse_deadline(corrective_action.get("resubmission_due_date"))
        if due_at is None or due_at >= datetime.now(timezone.utc):
            continue
        submission = service.repository.get_submission_instance(
            str(corrective_action.get("submission_id") or ""),
            user_token=actor.user_token,
        ) or {}
        service.notification_service.queue_events(
            trigger_event=NOTIFICATION_TRIGGER_CORRECTIVE_ACTION_OVERDUE,
            entity_type="submission_corrective_action",
            entity_id=str(corrective_action.get("id") or ""),
            actor=actor,
            context={
                "submission_id": submission.get("submission_id"),
                "report_name": submission.get("report_name"),
                "issue_source": corrective_action.get("issue_source"),
                "resubmission_due_date": corrective_action.get("resubmission_due_date"),
            },
        )
        overdue_corrective_actions += 1
    return {
        "scanned_attestations": len(pending_attestations),
        "bypassed_attestations": bypassed_attestations,
        "scanned_corrective_actions": len(open_corrective_actions),
        "overdue_corrective_actions": overdue_corrective_actions,
    }


def _validate_external_event_stage(existing_events: list[dict[str, Any]], new_stage: str) -> None:
    if not existing_events:
        if new_stage != EXTERNAL_EVENT_SUBMITTED:
            raise ValueError("The first external event must record the submission to the regulator.")
        return
    existing_stages = {str(event.get("stage") or "").strip().upper() for event in existing_events}
    if new_stage in {EXTERNAL_EVENT_TECHNICAL_ACCEPTED, EXTERNAL_EVENT_TECHNICAL_REJECTED} and EXTERNAL_EVENT_SUBMITTED not in existing_stages:
        raise ValueError("A technical acknowledgment cannot be recorded before the submission event.")
    if new_stage in {EXTERNAL_EVENT_BUSINESS_RETURNED, EXTERNAL_EVENT_ACCEPTED_FINAL, EXTERNAL_EVENT_DEFAULT_OR_PENALTY, EXTERNAL_EVENT_RESUBMISSION_REQUIRED} and not (
        existing_stages & {EXTERNAL_EVENT_SUBMITTED, EXTERNAL_EVENT_TECHNICAL_ACCEPTED, EXTERNAL_EVENT_TECHNICAL_REJECTED}
    ):
        raise ValueError("A regulator disposition cannot be recorded before a submission or technical acknowledgment exists.")


def _parse_deadline(value: Any) -> datetime | None:
    if value in (None, ""):
        return None
    text = str(value)
    try:
        parsed = datetime.fromisoformat(text.replace("Z", "+00:00"))
    except ValueError:
        try:
            parsed = datetime.fromisoformat(f"{text}T00:00:00+00:00")
        except ValueError:
            return None
    if parsed.tzinfo is None:
        return parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


__all__ = [
    "add_submission_attestation",
    "add_submission_corrective_action",
    "add_submission_evidence",
    "add_submission_external_event",
    "run_governance_scan",
    "update_submission_attestation",
    "update_submission_corrective_action",
]
