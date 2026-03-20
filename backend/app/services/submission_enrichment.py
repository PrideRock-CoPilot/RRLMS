from __future__ import annotations

from datetime import date
from typing import Any, Callable

from ..domain.constants import (
    APPROVAL_APPROVED,
    APPROVAL_PENDING,
    APPROVAL_REJECTED,
    NOTIFICATION_TRIGGER_APPROVAL_OVERDUE,
    NOTIFICATION_TRIGGER_SUBMISSION_OVERDUE,
    NOTIFICATION_TRIGGER_TASK_OVERDUE,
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
from .submission_timeline import (
    days_until,
    highest_sla_status,
    parse_date,
    parse_optional_date,
    sla_status_for_due_date,
    subtract_business_days,
    utc_today,
)


TERMINAL_TASK_STATUSES = {TASK_STATUS_COMPLETED, TASK_STATUS_CANCELLED}
OVERDUE_NOTIFICATION_TRIGGERS = {
    NOTIFICATION_TRIGGER_APPROVAL_OVERDUE,
    NOTIFICATION_TRIGGER_SUBMISSION_OVERDUE,
    NOTIFICATION_TRIGGER_TASK_OVERDUE,
}
FLAGGED_LIFECYCLE_ACTIONS = {
    SUBMISSION_ACTION_RETURNED_BY_STATE,
    SUBMISSION_ACTION_RESUBMISSION_CREATED,
}
FINALIZED_WORKFLOW_STATES = {
    WORKFLOW_ACCEPTED_BY_STATE,
    WORKFLOW_SUBMITTED,
}


def build_alert_counts_by_submission(
    *,
    submission_ids: set[str],
    tasks_by_submission: dict[str, list[dict[str, Any]]],
    approvals_by_submission: dict[str, list[dict[str, Any]]],
    notification_events: list[dict[str, Any]],
) -> dict[str, int]:
    counts = {submission_id: 0 for submission_id in submission_ids}
    task_to_submission = {
        task["id"]: submission_id
        for submission_id, task_rows in tasks_by_submission.items()
        for task in task_rows
    }
    approval_to_submission = {
        approval["id"]: submission_id
        for submission_id, approval_rows in approvals_by_submission.items()
        for approval in approval_rows
    }

    for event in notification_events:
        trigger = str(event.get("trigger_event", "")).strip().upper()
        if trigger not in OVERDUE_NOTIFICATION_TRIGGERS:
            continue

        related_entity_type = str(event.get("related_entity_type", "")).strip()
        related_entity_id = str(event.get("related_entity_id", "")).strip()
        submission_id = None
        if related_entity_type == "submission_instance":
            submission_id = related_entity_id
        elif related_entity_type == "submission_task":
            submission_id = task_to_submission.get(related_entity_id)
        elif related_entity_type == "submission_approval":
            submission_id = approval_to_submission.get(related_entity_id)

        if submission_id in counts:
            counts[submission_id] += 1
    return counts


def approval_step_allocations(step_count: int, workflow_timeline: dict[str, Any]) -> list[int]:
    if step_count <= 0:
        return []

    review_windows = [
        max(int(workflow_timeline.get("manager_review_days") or 2), 0),
        max(int(workflow_timeline.get("compliance_review_days") or 1), 0),
        max(int(workflow_timeline.get("final_approval_days") or 1), 1),
    ]
    if step_count <= len(review_windows):
        extra = len(review_windows) - step_count
        allocations = [sum(review_windows[: extra + 1])]
        allocations.extend(review_windows[extra + 1 :])
    else:
        total_days = max(sum(review_windows), step_count)
        base_days, remainder = divmod(total_days, step_count)
        allocations = [base_days + (1 if index < remainder else 0) for index in range(step_count)]

    if any(allocation <= 0 for allocation in allocations):
        total_days = max(sum(review_windows), step_count)
        base_days, remainder = divmod(total_days, step_count)
        return [base_days + (1 if index < remainder else 0) for index in range(step_count)]
    return allocations


def build_approval_due_dates(
    *,
    approvals: list[dict[str, Any]],
    submission: dict[str, Any],
    workflow_timeline: dict[str, Any],
    holiday_dates: set[date],
) -> dict[str, date]:
    if not approvals:
        return {}

    due_to_state = parse_date(submission["due_to_state"])
    buffer_days = max(int(workflow_timeline.get("buffer_days") or 1), 0)
    allocations = approval_step_allocations(len(approvals), workflow_timeline)

    deadlines: dict[str, date] = {}
    remaining_days = buffer_days
    for approval_record, allocation in zip(reversed(approvals), reversed(allocations)):
        deadlines[approval_record["id"]] = subtract_business_days(due_to_state, remaining_days, holiday_dates)
        remaining_days += allocation
    return deadlines


def build_pending_approval_items(
    *,
    packages: list[dict[str, Any]],
    can_access_submission_approval: Callable[[dict[str, Any], dict[str, Any]], bool],
) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    for package in packages:
        submission = package["submission"]
        current_approval = next(
            (step for step in package["approval_steps"] if step.get("is_current_step")),
            None,
        )
        if not current_approval:
            continue
        if not can_access_submission_approval(submission, current_approval):
            continue
        items.append(
            {
                "id": current_approval["id"],
                "submission_record_id": submission["id"],
                "submission_id": submission["submission_id"],
                "report_id": submission["report_id"],
                "report_name": submission["report_name"],
                "payor": submission["payor"],
                "state": submission["state"],
                "lob": submission["lob"],
                "workflow_state": submission["workflow_state"],
                "step_order": current_approval["step_order"],
                "step_name": current_approval["step_name"],
                "approver_name": current_approval["approver_name"],
                "approver_role": current_approval["approver_role"],
                "approval_status": current_approval["status"],
                "due_date": current_approval.get("due_date"),
                "sla_status": current_approval["sla_status"],
                "submission_due_to_state": submission["due_to_state"],
                "submission_sla_status": submission["submission_sla_status"],
                "task_sla_status": submission["task_sla_status"],
                "next_due_at": submission["next_due_at"],
                "alert_count": submission["alert_count"],
            }
        )

    return sorted(
        items,
        key=lambda item: item.get("due_date") or item.get("next_due_at") or item["submission_due_to_state"],
    )


def enrich_submission_parts(
    *,
    submission: dict[str, Any],
    tasks: list[dict[str, Any]],
    approvals: list[dict[str, Any]],
    actions: list[dict[str, Any]],
    alert_count: int,
    workflow_timeline: dict[str, Any],
    holiday_dates: set[date],
) -> tuple[dict[str, Any], list[dict[str, Any]], list[dict[str, Any]]]:
    today = utc_today()
    submission_record = dict(submission)
    task_records = [dict(task) for task in tasks]
    approval_records = sorted(
        [dict(approval) for approval in approvals],
        key=lambda item: int(item.get("step_order") or 0),
    )
    action_records = [dict(action) for action in actions]

    due_to_state = parse_date(submission_record["due_to_state"])
    workflow_state = str(submission_record.get("workflow_state") or "")
    is_completed = workflow_state in FINALIZED_WORKFLOW_STATES or submission_record.get("status") == "Completed"
    has_rejection = any(item["status"] == APPROVAL_REJECTED for item in approval_records)
    submission_risk_level = SLA_STATUS_COMPLETED if is_completed else sla_status_for_due_date(due_to_state, today)
    submission_sla_status = (
        SLA_STATUS_COMPLETED
        if is_completed
        else SLA_STATUS_REJECTED
        if has_rejection
        else submission_risk_level
    )

    approval_due_dates = build_approval_due_dates(
        approvals=approval_records,
        submission=submission_record,
        workflow_timeline=workflow_timeline,
        holiday_dates=holiday_dates,
    )
    current_pending = next((item for item in approval_records if item["status"] == APPROVAL_PENDING), None)
    current_approval_due_date: date | None = None
    for approval_record in approval_records:
        deadline = approval_due_dates.get(approval_record["id"])
        if approval_record["status"] == APPROVAL_APPROVED:
            approval_record["sla_status"] = SLA_STATUS_COMPLETED
        elif approval_record["status"] == APPROVAL_REJECTED:
            approval_record["sla_status"] = SLA_STATUS_REJECTED
        else:
            approval_record["sla_status"] = sla_status_for_due_date(deadline, today)
        approval_record["due_date"] = deadline.isoformat() if deadline else None
        approval_record["is_current_step"] = bool(current_pending and current_pending["id"] == approval_record["id"])
        if approval_record["is_current_step"] and deadline:
            current_approval_due_date = deadline

    open_task_due_dates: list[date] = []
    for task_record in task_records:
        deadline = parse_optional_date(task_record.get("due_date"))
        if task_record["status"] in TERMINAL_TASK_STATUSES:
            task_record["sla_status"] = SLA_STATUS_COMPLETED
            continue
        task_record["sla_status"] = sla_status_for_due_date(deadline, today)
        if deadline:
            open_task_due_dates.append(deadline)

    open_task_statuses = [task["sla_status"] for task in task_records if task["status"] not in TERMINAL_TASK_STATUSES]
    if open_task_statuses:
        task_sla_status = highest_sla_status(open_task_statuses)
    elif task_records:
        task_sla_status = SLA_STATUS_COMPLETED
    else:
        task_sla_status = SLA_STATUS_NORMAL

    if current_pending:
        current_pending_enriched = next(
            (approval for approval in approval_records if approval["id"] == current_pending["id"]),
            None,
        )
        approval_sla_status = current_pending_enriched["sla_status"] if current_pending_enriched else SLA_STATUS_NORMAL
        current_owner_name = current_pending.get("approver_name") or ""
        current_owner_role = current_pending.get("approver_role") or ""
        current_step_name = current_pending.get("step_name") or ""
    elif has_rejection:
        approval_sla_status = SLA_STATUS_REJECTED
        current_owner_name = ""
        current_owner_role = ""
        current_step_name = "Rejected"
    elif workflow_state == WORKFLOW_RETURNED_BY_STATE:
        approval_sla_status = SLA_STATUS_NORMAL
        current_owner_name = submission_record.get("assigned_analyst") or ""
        current_owner_role = ROLE_ANALYST if current_owner_name else ""
        current_step_name = "Returned by State"
    elif workflow_state in {WORKFLOW_READY_TO_SUBMIT, WORKFLOW_SUBMITTED_TO_STATE}:
        approval_sla_status = SLA_STATUS_COMPLETED
        current_owner_name = submission_record.get("assigned_analyst") or ""
        current_owner_role = ROLE_ANALYST if current_owner_name else ""
        current_step_name = "Ready to Submit" if workflow_state == WORKFLOW_READY_TO_SUBMIT else "Submitted to State"
    elif workflow_state in FINALIZED_WORKFLOW_STATES:
        approval_sla_status = SLA_STATUS_COMPLETED
        current_owner_name = ""
        current_owner_role = ""
        current_step_name = "Accepted by State"
    elif approval_records:
        approval_sla_status = SLA_STATUS_COMPLETED
        current_owner_name = ""
        current_owner_role = ""
        current_step_name = "Approved Internally"
    else:
        approval_sla_status = SLA_STATUS_NORMAL
        current_owner_name = submission_record.get("assigned_analyst") or ""
        current_owner_role = ROLE_ANALYST if current_owner_name else ""
        current_step_name = submission_record.get("workflow_state") or ""

    next_due_candidates: list[date] = []
    if submission_sla_status not in {SLA_STATUS_COMPLETED, SLA_STATUS_REJECTED}:
        next_due_candidates.append(due_to_state)
    if current_approval_due_date:
        next_due_candidates.append(current_approval_due_date)
    next_due_candidates.extend(open_task_due_dates)
    next_due_at = min(next_due_candidates).isoformat() if next_due_candidates else None

    lifecycle_flag_action = next(
        (
            action
            for action in action_records
            if str(action.get("action_type") or "") in FLAGGED_LIFECYCLE_ACTIONS
        ),
        None,
    )
    submission_record["days_until_due"] = days_until(due_to_state, today=today)
    submission_record["risk_level"] = submission_risk_level
    submission_record["status"] = submission_status_label(
        submission_record=submission_record,
        submission_risk_level=submission_risk_level,
        has_rejection=has_rejection,
    )
    submission_record["lifecycle_flagged"] = bool(
        lifecycle_flag_action or workflow_state == WORKFLOW_RETURNED_BY_STATE
    )
    submission_record["lifecycle_flag_reason"] = lifecycle_flag_reason(
        workflow_state,
        lifecycle_flag_action,
    )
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
    submission_record["pending_approval_count"] = len(
        [approval for approval in approval_records if approval["status"] == APPROVAL_PENDING]
    )
    return submission_record, task_records, approval_records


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
