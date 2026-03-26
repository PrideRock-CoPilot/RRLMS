"""
Breadcrumbs: backend > app > services > submission enrichment status
Purpose: Centralize submission runtime status labels, ownership fallbacks, and shared enrichment constants.
Public contract: Exports constants and status helpers used by submission enrichment and downstream service reads.
"""
from __future__ import annotations

from typing import Any

from ..domain.constants import (
    APPROVAL_ASSIGNMENT_APPROVED,
    ROLE_ANALYST,
    SLA_STATUS_COMPLETED,
    SLA_STATUS_NORMAL,
    SLA_STATUS_OVERDUE,
    SLA_STATUS_REJECTED,
    SUBMISSION_ACTION_RESUBMISSION_CREATED,
    SUBMISSION_ACTION_RETURNED_BY_STATE,
    TASK_STATUS_CANCELLED,
    TASK_STATUS_COMPLETED,
    WORKFLOW_ACCEPTED_BY_STATE,
    WORKFLOW_READY_TO_SUBMIT,
    WORKFLOW_RETURNED_BY_STATE,
    WORKFLOW_SUBMITTED,
    WORKFLOW_SUBMITTED_TO_STATE,
)


TERMINAL_TASK_STATUSES = {TASK_STATUS_COMPLETED, TASK_STATUS_CANCELLED}
FLAGGED_LIFECYCLE_ACTIONS = {
    SUBMISSION_ACTION_RETURNED_BY_STATE,
    SUBMISSION_ACTION_RESUBMISSION_CREATED,
}
FINALIZED_WORKFLOW_STATES = {
    WORKFLOW_ACCEPTED_BY_STATE,
    WORKFLOW_SUBMITTED,
}


# Section: submission status helpers

def submission_status_label(
    *,
    submission_record: dict[str, Any],
    submission_risk_level: str,
    has_rejection: bool,
) -> str:
    workflow_state = submission_record.get("workflow_state")
    if workflow_state in FINALIZED_WORKFLOW_STATES or submission_record.get("status") == "Completed":
        return "Completed"
    if workflow_state == WORKFLOW_SUBMITTED_TO_STATE:
        return "Submitted to State"
    if workflow_state == WORKFLOW_READY_TO_SUBMIT:
        return "Ready to Submit"
    if workflow_state == WORKFLOW_RETURNED_BY_STATE:
        return "Returned by State"
    if has_rejection or submission_record.get("status") == "Closed":
        return "Closed"
    if submission_risk_level == SLA_STATUS_OVERDUE:
        return "Overdue"
    return "Open"


def lifecycle_flag_reason(
    workflow_state: str,
    action: dict[str, Any] | None,
) -> str:
    if workflow_state == WORKFLOW_RETURNED_BY_STATE:
        return "Returned by State"
    if not action:
        return ""
    action_type = str(action.get("action_type") or "")
    if action_type == SUBMISSION_ACTION_RETURNED_BY_STATE:
        return "Returned by State"
    if action_type == SUBMISSION_ACTION_RESUBMISSION_CREATED:
        return "Resubmission Created"
    return action_type.replace("_", " ").title()


# Section: approval ownership helpers

def resolve_approval_runtime_context(
    *,
    submission_record: dict[str, Any],
    workflow_state: str,
    assignment_records: list[dict[str, Any]],
    current_assignment: dict[str, Any] | None,
    has_denial: bool,
    clarification_requested: bool,
    rework_requested: bool,
    all_groups_approved: bool,
) -> tuple[str, str, str, str]:
    if current_assignment:
        return (
            current_assignment["sla_status"],
            current_assignment.get("assignee_name") or "",
            current_assignment.get("assignee_role") or "",
            current_assignment.get("workflow_step_name") or "",
        )
    if has_denial:
        return (SLA_STATUS_REJECTED, "", "", "Denied")
    if clarification_requested:
        return _analyst_owned_context(submission_record, "Clarification Requested")
    if rework_requested:
        return _analyst_owned_context(submission_record, "Rework Requested")
    if workflow_state == WORKFLOW_RETURNED_BY_STATE:
        return _analyst_owned_context(submission_record, "Returned by State")
    if workflow_state in {WORKFLOW_READY_TO_SUBMIT, WORKFLOW_SUBMITTED_TO_STATE}:
        return (
            SLA_STATUS_COMPLETED,
            submission_record.get("assigned_analyst") or "",
            ROLE_ANALYST if submission_record.get("assigned_analyst") else "",
            "Ready to Submit" if workflow_state == WORKFLOW_READY_TO_SUBMIT else "Submitted to State",
        )
    if workflow_state in FINALIZED_WORKFLOW_STATES:
        return (SLA_STATUS_COMPLETED, "", "", "Accepted by State")
    if all_groups_approved or _all_assignments_approved(assignment_records):
        return (SLA_STATUS_COMPLETED, "", "", "Approved Internally")
    return _analyst_owned_context(submission_record, submission_record.get("workflow_state") or "")


def _analyst_owned_context(
    submission_record: dict[str, Any],
    step_name: str,
) -> tuple[str, str, str, str]:
    analyst_name = submission_record.get("assigned_analyst") or ""
    analyst_role = ROLE_ANALYST if analyst_name else ""
    return (SLA_STATUS_NORMAL, analyst_name, analyst_role, step_name)


def _all_assignments_approved(assignment_records: list[dict[str, Any]]) -> bool:
    return bool(assignment_records) and all(
        str(assignment.get("status") or "").upper() == APPROVAL_ASSIGNMENT_APPROVED
        for assignment in assignment_records
    )


__all__ = [
    "FINALIZED_WORKFLOW_STATES",
    "FLAGGED_LIFECYCLE_ACTIONS",
    "TERMINAL_TASK_STATUSES",
    "lifecycle_flag_reason",
    "resolve_approval_runtime_context",
    "submission_status_label",
]
