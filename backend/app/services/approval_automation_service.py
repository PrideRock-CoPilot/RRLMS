# Breadcrumbs: backend > app > services > approval automation service
# Purpose: Run reminder and escalation automation against the native approval-assignment runtime.
# Public contract: Exports ApprovalAutomationService used by admin operations and scheduled automation flows.
from __future__ import annotations

from typing import Any

from ..domain.constants import APPROVAL_ASSIGNMENT_ACTIVE, APPROVAL_ASSIGNMENT_ESCALATED
from ..lib.auth import ActorContext
from .submission_timeline import deadline_elapsed, parse_date


# Section: approval automation orchestration

class ApprovalAutomationService:
    def __init__(self, repository, approval_runtime):
        self.repository = repository
        self.approval_runtime = approval_runtime

    def run_once(self, actor: ActorContext) -> dict[str, Any]:
        reminded = 0
        escalated = 0
        assignments = self.repository.list_open_approval_assignments(user_token=actor.user_token)
        groups_by_id: dict[str, dict[str, Any]] = {}
        submission_states: dict[str, str | None] = {}
        holiday_dates_by_state: dict[str, set] = {}
        for assignment in assignments:
            if assignment["status"] not in {APPROVAL_ASSIGNMENT_ACTIVE, APPROVAL_ASSIGNMENT_ESCALATED}:
                continue
            group = groups_by_id.get(assignment["group_id"])
            if group is None:
                group = next(
                    (
                        item
                        for item in self.repository.list_submission_approval_groups(
                            assignment["submission_id"],
                            user_token=actor.user_token,
                        )
                        if item["id"] == assignment["group_id"]
                    ),
                    None,
                )
                if group is None:
                    continue
                groups_by_id[group["id"]] = group
            metadata = group.get("metadata_json") or {}
            holiday_dates = _holiday_dates_for_assignment(
                self.repository,
                assignment,
                actor,
                submission_states=submission_states,
                holiday_dates_by_state=holiday_dates_by_state,
            )
            if _should_escalate(assignment, metadata, holiday_dates):
                self.approval_runtime.escalate_assignment(
                    assignment["submission_id"],
                    assignment["id"],
                    {"targets": group.get("escalation_targets_json") or []},
                    actor,
                )
                escalated += 1
                continue
            if _should_remind(assignment, metadata, holiday_dates):
                self.approval_runtime.remind_assignment(
                    assignment["submission_id"],
                    assignment["id"],
                    actor,
                )
                reminded += 1
        return {
            "scanned_assignments": len(assignments),
            "reminded_assignments": reminded,
            "escalated_assignments": escalated,
        }


def _should_remind(
    assignment: dict[str, Any],
    metadata: dict[str, Any],
    holiday_dates: set,
) -> bool:
    delay = int(metadata.get("reminder_delay_days") or 0)
    interval = int(metadata.get("reminder_interval_days") or 0)
    delay_unit = str(metadata.get("reminder_delay_unit") or "BUSINESS_DAYS")
    interval_unit = str(metadata.get("reminder_interval_unit") or "BUSINESS_DAYS")
    activated_at = assignment.get("activated_at")
    if delay <= 0 or not activated_at:
        return False
    if assignment.get("reminder_count") and interval <= 0:
        return False
    reference = assignment.get("last_reminded_at") or activated_at
    reminder_count = int(assignment.get("reminder_count") or 0)
    if reminder_count == 0:
        return deadline_elapsed(
            activated_at,
            amount=max(delay, 1),
            unit=delay_unit,
            holiday_dates=holiday_dates,
        )
    return deadline_elapsed(
        reference,
        amount=max(interval, 1),
        unit=interval_unit,
        holiday_dates=holiday_dates,
    )


def _should_escalate(
    assignment: dict[str, Any],
    metadata: dict[str, Any],
    holiday_dates: set,
) -> bool:
    if assignment.get("escalated_at"):
        return False
    delay = int(metadata.get("escalation_delay_days") or 0)
    delay_unit = str(metadata.get("escalation_delay_unit") or "BUSINESS_DAYS")
    activated_at = assignment.get("activated_at")
    if delay <= 0 or not activated_at:
        return False
    return deadline_elapsed(
        activated_at,
        amount=delay,
        unit=delay_unit,
        holiday_dates=holiday_dates,
    )


def _holiday_dates_for_assignment(
    repository,
    assignment: dict[str, Any],
    actor: ActorContext,
    *,
    submission_states: dict[str, str | None],
    holiday_dates_by_state: dict[str, set],
) -> set:
    submission_id = str(assignment.get("submission_id") or "")
    state = submission_states.get(submission_id)
    if submission_id and state is None and submission_id not in submission_states:
        submission = repository.get_submission_instance(submission_id, user_token=actor.user_token) or {}
        state = str(submission.get("state") or "").strip() or None
        submission_states[submission_id] = state
    if not state:
        return set()
    if state not in holiday_dates_by_state:
        holiday_rows = repository.list_holiday_rows(state, user_token=actor.user_token)
        holiday_dates_by_state[state] = {
            parse_date(str(row["holiday_date"]))
            for row in holiday_rows
            if row.get("holiday_date")
        }
    return holiday_dates_by_state[state]


__all__ = ["ApprovalAutomationService"]
