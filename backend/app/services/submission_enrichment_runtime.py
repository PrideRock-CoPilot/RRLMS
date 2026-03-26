"""
Breadcrumbs: backend > app > services > submission enrichment runtime
Purpose: Enrich submission detail packages with task, approval, SLA, and ownership runtime state.
Public contract: Exports the core submission runtime enrichment helper used by package assembly and detail reads.
"""
from __future__ import annotations

from typing import Any

from ..domain.constants import (
    APPROVAL_ASSIGNMENT_APPROVED,
    APPROVAL_ASSIGNMENT_CLARIFICATION_REQUESTED,
    APPROVAL_ASSIGNMENT_DENIED,
    APPROVAL_ASSIGNMENT_REWORK_REQUESTED,
    APPROVAL_GROUP_APPROVED,
    APPROVAL_GROUP_CLARIFICATION_REQUESTED,
    APPROVAL_GROUP_DENIED,
    APPROVAL_GROUP_REWORK_REQUESTED,
    SLA_STATUS_COMPLETED,
    SLA_STATUS_NORMAL,
    SLA_STATUS_REJECTED,
    WORKFLOW_RETURNED_BY_STATE,
)
from .approval_runtime_projection import (
    current_actionable_assignment,
    sort_runtime_assignments,
    unresolved_assignment_count,
)
from .submission_enrichment_status import (
    FINALIZED_WORKFLOW_STATES,
    FLAGGED_LIFECYCLE_ACTIONS,
    TERMINAL_TASK_STATUSES,
    lifecycle_flag_reason,
    resolve_approval_runtime_context,
    submission_status_label,
)
from .submission_timeline import (
    days_until,
    highest_sla_status,
    parse_date,
    parse_optional_date,
    sla_status_for_due_date,
    utc_today,
)


# Section: submission runtime enrichment

def enrich_submission_parts(
    *,
    submission: dict[str, Any],
    tasks: list[dict[str, Any]],
    approval_groups: list[dict[str, Any]],
    approval_assignments: list[dict[str, Any]],
    actions: list[dict[str, Any]],
    alert_count: int,
) -> tuple[dict[str, Any], list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]]]:
    today = utc_today()
    submission_record = dict(submission)
    task_records = [dict(task) for task in tasks]
    group_records = sorted(
        [dict(group) for group in approval_groups],
        key=lambda item: (int(item.get("workflow_step_order") or 0), str(item.get("id") or "")),
    )
    assignment_records = sort_runtime_assignments(approval_assignments)
    action_records = [dict(action) for action in actions]

    due_to_state = parse_date(submission_record["due_to_state"])
    workflow_state = str(submission_record.get("workflow_state") or "")
    is_completed = workflow_state in FINALIZED_WORKFLOW_STATES or submission_record.get("status") == "Completed"
    has_denial = _has_status(group_records, APPROVAL_GROUP_DENIED) or _has_status(assignment_records, APPROVAL_ASSIGNMENT_DENIED)
    clarification_requested = _has_status(group_records, APPROVAL_GROUP_CLARIFICATION_REQUESTED)
    rework_requested = _has_status(group_records, APPROVAL_GROUP_REWORK_REQUESTED)
    all_groups_approved = bool(group_records) and all(
        str(group.get("status") or "").upper() == APPROVAL_GROUP_APPROVED
        for group in group_records
    )

    submission_risk_level = SLA_STATUS_COMPLETED if is_completed else sla_status_for_due_date(due_to_state, today)
    submission_sla_status = (
        SLA_STATUS_COMPLETED if is_completed else SLA_STATUS_REJECTED if has_denial else submission_risk_level
    )

    current_assignment = current_actionable_assignment(assignment_records)
    current_assignment_id = current_assignment.get("id") if current_assignment else None
    _decorate_assignment_records(assignment_records, today=today, current_assignment_id=current_assignment_id)
    current_assignment = next(
        (
            assignment_record
            for assignment_record in assignment_records
            if current_assignment_id and assignment_record["id"] == current_assignment_id
        ),
        None,
    )
    current_assignment_due_date = parse_optional_date(current_assignment.get("due_at") if current_assignment else None)

    open_task_due_dates = _decorate_task_records(task_records, today=today)
    task_sla_status = _task_summary_status(task_records)
    approval_sla_status, current_owner_name, current_owner_role, current_step_name = resolve_approval_runtime_context(
        submission_record=submission_record,
        workflow_state=workflow_state,
        assignment_records=assignment_records,
        current_assignment=current_assignment,
        has_denial=has_denial,
        clarification_requested=clarification_requested,
        rework_requested=rework_requested,
        all_groups_approved=all_groups_approved,
    )
    next_due_at = _next_due_at(
        due_to_state=due_to_state,
        submission_sla_status=submission_sla_status,
        current_assignment_due_date=current_assignment_due_date,
        open_task_due_dates=open_task_due_dates,
    )
    lifecycle_flag_action = next(
        (action for action in action_records if str(action.get("action_type") or "") in FLAGGED_LIFECYCLE_ACTIONS),
        None,
    )
    submission_record["days_until_due"] = days_until(due_to_state, today=today)
    submission_record["risk_level"] = submission_risk_level
    submission_record["status"] = submission_status_label(
        submission_record=submission_record,
        submission_risk_level=submission_risk_level,
        has_rejection=has_denial,
    )
    submission_record["lifecycle_flagged"] = bool(
        lifecycle_flag_action or workflow_state == WORKFLOW_RETURNED_BY_STATE
    )
    submission_record["lifecycle_flag_reason"] = lifecycle_flag_reason(workflow_state, lifecycle_flag_action)
    submission_record["current_owner_name"] = current_owner_name
    submission_record["current_owner_role"] = current_owner_role
    submission_record["current_step_name"] = current_step_name
    submission_record["submission_sla_status"] = submission_sla_status
    submission_record["approval_sla_status"] = approval_sla_status
    submission_record["task_sla_status"] = task_sla_status
    submission_record["next_due_at"] = next_due_at
    submission_record["alert_count"] = int(alert_count)
    submission_record["open_task_count"] = len(
        [task for task in task_records if task["status"] not in TERMINAL_TASK_STATUSES]
    )
    submission_record["pending_approval_count"] = unresolved_assignment_count(assignment_records)
    return submission_record, task_records, group_records, assignment_records


# Section: record decoration helpers

def _has_status(rows: list[dict[str, Any]], status: str) -> bool:
    return any(str(row.get("status") or "").upper() == status for row in rows)


def _decorate_assignment_records(
    assignment_records: list[dict[str, Any]],
    *,
    today: date,
    current_assignment_id: str | None,
) -> None:
    for assignment_record in assignment_records:
        assignment_record["sla_status"] = _assignment_sla_status(assignment_record, today=today)
        assignment_record["is_current_step"] = bool(
            current_assignment_id and current_assignment_id == assignment_record["id"]
        )


def _assignment_sla_status(assignment_record: dict[str, Any], *, today: date) -> str:
    status = str(assignment_record.get("status") or "").upper()
    deadline = parse_optional_date(assignment_record.get("due_at"))
    if status == APPROVAL_ASSIGNMENT_APPROVED:
        return SLA_STATUS_COMPLETED
    if status == APPROVAL_ASSIGNMENT_DENIED:
        return SLA_STATUS_REJECTED
    if status in {APPROVAL_ASSIGNMENT_CLARIFICATION_REQUESTED, APPROVAL_ASSIGNMENT_REWORK_REQUESTED}:
        return SLA_STATUS_NORMAL
    return sla_status_for_due_date(deadline, today)


def _decorate_task_records(task_records: list[dict[str, Any]], *, today: date) -> list[date]:
    open_task_due_dates: list[date] = []
    for task_record in task_records:
        deadline = parse_optional_date(task_record.get("due_date"))
        if task_record["status"] in TERMINAL_TASK_STATUSES:
            task_record["sla_status"] = SLA_STATUS_COMPLETED
            continue
        task_record["sla_status"] = sla_status_for_due_date(deadline, today)
        if deadline:
            open_task_due_dates.append(deadline)
    return open_task_due_dates


def _task_summary_status(task_records: list[dict[str, Any]]) -> str:
    open_task_statuses = [
        task["sla_status"]
        for task in task_records
        if task["status"] not in TERMINAL_TASK_STATUSES
    ]
    if open_task_statuses:
        return highest_sla_status(open_task_statuses)
    if task_records:
        return SLA_STATUS_COMPLETED
    return SLA_STATUS_NORMAL


def _next_due_at(
    *,
    due_to_state: date,
    submission_sla_status: str,
    current_assignment_due_date: date | None,
    open_task_due_dates: list[date],
) -> str | None:
    next_due_candidates: list[date] = []
    if submission_sla_status not in {SLA_STATUS_COMPLETED, SLA_STATUS_REJECTED}:
        next_due_candidates.append(due_to_state)
    if current_assignment_due_date:
        next_due_candidates.append(current_assignment_due_date)
    next_due_candidates.extend(open_task_due_dates)
    return min(next_due_candidates).isoformat() if next_due_candidates else None


__all__ = ["enrich_submission_parts"]
