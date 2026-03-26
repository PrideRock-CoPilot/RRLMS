# Breadcrumbs: backend > app > repositories > submission governance mutations
# Purpose: Own submission governance write helpers for attestation, evidence, external-event, and corrective-action records.
# Public contract: Exports submission governance mutation helpers used by the submissions repository facade.
from __future__ import annotations

from typing import Any
from uuid import uuid4

from ..lib.auth import ActorContext
from ..sql import table_names as tables
from .base import utc_now_iso
from .submission_activity import add_submission_activity


def add_submission_attestation(
    repository,
    submission_id: str,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any]:
    now = utc_now_iso()
    record = {
        "id": payload.get("id") or f"att-{uuid4().hex[:10]}",
        "submission_id": submission_id,
        "attestation_type": payload.get("attestation_type") or "",
        "requested_role": payload.get("requested_role") or "",
        "requested_from": payload.get("requested_from") or "",
        "due_at": payload.get("due_at"),
        "status": payload.get("status") or "PENDING",
        "comments": payload.get("comments") or "",
        "responded_at": payload.get("responded_at"),
        "bypass_reason": payload.get("bypass_reason") or "",
        "created_at": now,
        "created_by": actor.actor_name,
        "updated_at": now,
        "updated_by": actor.actor_name,
        "is_active": 1,
    }
    repository._insert(tables.SUBMISSION_ATTESTATIONS, record, user_token=actor.user_token)
    add_submission_activity(
        repository,
        submission_id,
        "Attestation Requested",
        actor.actor_name,
        record["attestation_type"] or "Attestation requested",
        user_token=actor.user_token,
    )
    repository._create_audit_event("submission_attestation", record["id"], "CREATE", actor, changes=record)
    return record


def update_submission_attestation(
    repository,
    submission_id: str,
    attestation_id: str,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any] | None:
    current = repository.get_submission_attestation(
        submission_id,
        attestation_id,
        user_token=actor.user_token,
    )
    if current is None:
        return None
    current["status"] = payload.get("status") or current.get("status") or "PENDING"
    current["comments"] = payload.get("comments", current.get("comments") or "")
    current["bypass_reason"] = payload.get("bypass_reason", current.get("bypass_reason") or "")
    current["responded_at"] = utc_now_iso() if current["status"] != "PENDING" else None
    current["updated_at"] = utc_now_iso()
    current["updated_by"] = actor.actor_name
    repository._update(tables.SUBMISSION_ATTESTATIONS, current, user_token=actor.user_token)
    add_submission_activity(
        repository,
        submission_id,
        "Attestation Updated",
        actor.actor_name,
        f"{current['attestation_type']} -> {current['status']}",
        user_token=actor.user_token,
    )
    repository._create_audit_event("submission_attestation", attestation_id, "UPDATE", actor, changes=payload)
    return repository.get_submission_attestation(submission_id, attestation_id, user_token=actor.user_token)


def add_submission_external_event(
    repository,
    submission_id: str,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any]:
    record = {
        "id": payload.get("id") or f"evt-{uuid4().hex[:10]}",
        "submission_id": submission_id,
        "stage": payload.get("stage") or "",
        "event_date": payload.get("event_date") or utc_now_iso()[:10],
        "summary": payload.get("summary") or "",
        "metadata_json": payload.get("metadata_json") or payload.get("metadata") or {},
        "created_at": utc_now_iso(),
        "created_by": actor.actor_name,
        "is_active": 1,
    }
    repository._insert(tables.SUBMISSION_EXTERNAL_EVENTS, record, user_token=actor.user_token)
    add_submission_activity(
        repository,
        submission_id,
        "External Event Recorded",
        actor.actor_name,
        record["stage"],
        user_token=actor.user_token,
    )
    repository._create_audit_event("submission_external_event", record["id"], "CREATE", actor, changes=record)
    return record


def add_submission_evidence(
    repository,
    submission_id: str,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any]:
    now = utc_now_iso()
    record = {
        "id": payload.get("id") or f"evd-{uuid4().hex[:10]}",
        "submission_id": submission_id,
        "external_event_id": payload.get("external_event_id"),
        "evidence_type": payload.get("evidence_type") or "",
        "storage_provider": payload.get("storage_provider") or "",
        "reference_url": payload.get("reference_url") or "",
        "checksum_hash": payload.get("checksum_hash") or "",
        "captured_at": payload.get("captured_at") or now,
        "captured_by": payload.get("captured_by") or actor.actor_name,
        "retention_until": payload.get("retention_until"),
        "description": payload.get("description") or "",
        "created_at": now,
        "created_by": actor.actor_name,
        "updated_at": now,
        "updated_by": actor.actor_name,
        "is_active": 1,
    }
    repository._insert(tables.SUBMISSION_EVIDENCE, record, user_token=actor.user_token)
    add_submission_activity(
        repository,
        submission_id,
        "Evidence Linked",
        actor.actor_name,
        record["evidence_type"] or "Evidence linked",
        user_token=actor.user_token,
    )
    repository._create_audit_event("submission_evidence", record["id"], "CREATE", actor, changes=record)
    return record


def add_submission_corrective_action(
    repository,
    submission_id: str,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any]:
    now = utc_now_iso()
    record = {
        "id": payload.get("id") or f"corract-{uuid4().hex[:10]}",
        "submission_id": submission_id,
        "external_event_id": payload.get("external_event_id"),
        "issue_source": payload.get("issue_source") or "",
        "issue_identified_at": payload.get("issue_identified_at") or now[:10],
        "resubmission_reason": payload.get("resubmission_reason") or "",
        "resubmission_due_date": payload.get("resubmission_due_date"),
        "corrective_action_summary": payload.get("corrective_action_summary") or "",
        "resolution_summary": payload.get("resolution_summary") or "",
        "closed_at": payload.get("closed_at"),
        "created_at": now,
        "created_by": actor.actor_name,
        "updated_at": now,
        "updated_by": actor.actor_name,
        "is_active": 1,
    }
    repository._insert(tables.SUBMISSION_CORRECTIVE_ACTIONS, record, user_token=actor.user_token)
    add_submission_activity(
        repository,
        submission_id,
        "Corrective Action Opened",
        actor.actor_name,
        record["issue_source"] or "Corrective action opened",
        user_token=actor.user_token,
    )
    repository._create_audit_event("submission_corrective_action", record["id"], "CREATE", actor, changes=record)
    return record


def update_submission_corrective_action(
    repository,
    submission_id: str,
    corrective_action_id: str,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any] | None:
    current = repository.get_submission_corrective_action(
        submission_id,
        corrective_action_id,
        user_token=actor.user_token,
    )
    if current is None:
        return None
    for key in (
        "resubmission_reason",
        "resubmission_due_date",
        "corrective_action_summary",
        "resolution_summary",
        "closed_at",
    ):
        if key in payload:
            current[key] = payload.get(key)
    current["updated_at"] = utc_now_iso()
    current["updated_by"] = actor.actor_name
    repository._update(tables.SUBMISSION_CORRECTIVE_ACTIONS, current, user_token=actor.user_token)
    add_submission_activity(
        repository,
        submission_id,
        "Corrective Action Updated",
        actor.actor_name,
        current.get("issue_source") or "Corrective action updated",
        user_token=actor.user_token,
    )
    repository._create_audit_event(
        "submission_corrective_action",
        corrective_action_id,
        "UPDATE",
        actor,
        changes=payload,
    )
    return repository.get_submission_corrective_action(
        submission_id,
        corrective_action_id,
        user_token=actor.user_token,
    )


__all__ = [
    "add_submission_attestation",
    "add_submission_corrective_action",
    "add_submission_evidence",
    "add_submission_external_event",
    "update_submission_attestation",
    "update_submission_corrective_action",
]
