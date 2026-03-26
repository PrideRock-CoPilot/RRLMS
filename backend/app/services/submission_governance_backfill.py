"""
Breadcrumbs: backend > app > services > submission governance backfill
Purpose: Backfill legacy submission lifecycle actions into typed submission external-event records for historical continuity.
Public contract: Exports backfill helpers used by the one-time external-event backfill script.
"""
from __future__ import annotations

from collections import defaultdict
from typing import Any

from ..domain.constants import (
    EXTERNAL_EVENT_ACCEPTED_FINAL,
    EXTERNAL_EVENT_BUSINESS_RETURNED,
    EXTERNAL_EVENT_DEFAULT_OR_PENALTY,
    EXTERNAL_EVENT_RESUBMISSION_REQUIRED,
    EXTERNAL_EVENT_SUBMITTED,
    SUBMISSION_ACTION_ACCEPTED_BY_STATE,
    SUBMISSION_ACTION_RESUBMISSION_CREATED,
    SUBMISSION_ACTION_RETURNED_BY_STATE,
    SUBMISSION_ACTION_SANCTION_RECORDED,
    SUBMISSION_ACTION_SUBMITTED_TO_STATE,
)


ACTION_STAGE_MAP = {
    SUBMISSION_ACTION_SUBMITTED_TO_STATE: EXTERNAL_EVENT_SUBMITTED,
    SUBMISSION_ACTION_RETURNED_BY_STATE: EXTERNAL_EVENT_BUSINESS_RETURNED,
    SUBMISSION_ACTION_ACCEPTED_BY_STATE: EXTERNAL_EVENT_ACCEPTED_FINAL,
    SUBMISSION_ACTION_RESUBMISSION_CREATED: EXTERNAL_EVENT_RESUBMISSION_REQUIRED,
    SUBMISSION_ACTION_SANCTION_RECORDED: EXTERNAL_EVENT_DEFAULT_OR_PENALTY,
}


def map_submission_action_to_external_event(action_record: dict[str, Any]) -> dict[str, Any] | None:
    action_type = str(action_record.get("action_type") or "").strip().upper()
    stage = ACTION_STAGE_MAP.get(action_type)
    if stage is None:
        return None

    event_date = str(
        action_record.get("effective_date")
        or action_record.get("created_at")
        or "",
    )[:10]
    summary = str(action_record.get("comments") or action_record.get("reason") or "").strip()
    if not summary:
        summary = f"Backfilled from legacy lifecycle action {action_type}."

    return {
        "stage": stage,
        "event_date": event_date,
        "summary": summary,
        "metadata_json": {
            "source": "legacy_submission_action_backfill",
            "source_action_id": action_record.get("id"),
            "source_action_type": action_type,
        },
    }


def backfill_submission_external_events(service, actor, *, apply: bool) -> dict[str, int]:
    actions_by_submission: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for action_record in service.repository.list_active_submission_actions(user_token=actor.user_token):
        submission_id = str(action_record.get("submission_id") or "").strip()
        if submission_id:
            actions_by_submission[submission_id].append(action_record)

    scanned_submissions = 0
    created_events = 0
    pending_events = 0

    for submission_id, action_records in actions_by_submission.items():
        scanned_submissions += 1
        existing_events = service.repository.list_submission_external_events(
            submission_id,
            user_token=actor.user_token,
        )
        existing_action_ids = {
            str((event.get("metadata_json") or {}).get("source_action_id") or "")
            for event in existing_events
        }
        action_records.sort(key=lambda record: str(record.get("effective_date") or record.get("created_at") or ""))

        for action_record in action_records:
            mapped_event = map_submission_action_to_external_event(action_record)
            if mapped_event is None:
                continue
            action_id = str(action_record.get("id") or "")
            if action_id and action_id in existing_action_ids:
                continue
            pending_events += 1
            if apply:
                service.repository.add_submission_external_event(
                    submission_id,
                    mapped_event,
                    actor,
                )
                created_events += 1

    return {
        "scanned_submissions": scanned_submissions,
        "pending_events": pending_events,
        "created_events": created_events,
    }


__all__ = [
    "ACTION_STAGE_MAP",
    "backfill_submission_external_events",
    "map_submission_action_to_external_event",
]
