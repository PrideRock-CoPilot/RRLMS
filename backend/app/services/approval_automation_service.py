# Breadcrumbs: backend > app > services > approval automation service
# Purpose: Run reminder and escalation automation against the native approval-assignment runtime.
# Public contract: Exports ApprovalAutomationService used by admin operations and scheduled automation flows.
from __future__ import annotations

from typing import Any

from ..domain.constants import APPROVAL_ASSIGNMENT_ACTIVE, APPROVAL_ASSIGNMENT_ESCALATED
from ..lib.auth import ActorContext
from .submission_timeline import days_until, parse_date, utc_today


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
            if _should_escalate(assignment, metadata):
                self.approval_runtime.escalate_assignment(
                    assignment["submission_id"],
                    assignment["id"],
                    {"targets": group.get("escalation_targets_json") or []},
                    actor,
                )
                escalated += 1
                continue
            if _should_remind(assignment, metadata):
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


def _should_remind(assignment: dict[str, Any], metadata: dict[str, Any]) -> bool:
    delay = int(metadata.get("reminder_delay_days") or 0)
    interval = int(metadata.get("reminder_interval_days") or 0)
    activated_at = assignment.get("activated_at")
    if delay <= 0 or not activated_at:
        return False
    if assignment.get("reminder_count") and interval <= 0:
        return False
    reference = assignment.get("last_reminded_at") or activated_at
    return days_until(parse_date(reference), today=utc_today()) <= -max(delay if assignment.get("reminder_count", 0) == 0 else interval, 1)


def _should_escalate(assignment: dict[str, Any], metadata: dict[str, Any]) -> bool:
    if assignment.get("escalated_at"):
        return False
    delay = int(metadata.get("escalation_delay_days") or 0)
    activated_at = assignment.get("activated_at")
    if delay <= 0 or not activated_at:
        return False
    return days_until(parse_date(activated_at), today=utc_today()) <= -delay


__all__ = ["ApprovalAutomationService"]
