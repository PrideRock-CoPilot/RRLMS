# Breadcrumbs: backend > app > services > submission service sla
# Purpose: Own submission SLA scan helpers for the service layer.
# Public contract: Exports SLA scan helpers used by the submission service facade.
from __future__ import annotations

from ..domain.constants import (
    NOTIFICATION_TRIGGER_APPROVAL_OVERDUE,
    NOTIFICATION_TRIGGER_SUBMISSION_OVERDUE,
    NOTIFICATION_TRIGGER_TASK_OVERDUE,
    SLA_STATUS_OVERDUE,
)
from ..lib.auth import ActorContext
from .approval_runtime_projection import current_actionable_assignment
from .submission_enrichment import TERMINAL_TASK_STATUSES


def run_sla_scan(service, actor: ActorContext) -> dict[str, int]:
    overdue_submissions = 0
    overdue_approvals = 0
    overdue_tasks = 0
    queued_events = 0
    submissions = service.list_submissions({}, actor)
    for submission in submissions:
        detail = service.get_submission_detail(submission["id"], actor)
        if not detail:
            continue
        submission_record = detail["submission"]
        current_approval = current_actionable_assignment(
            detail.get("approval_assignments", []),
        )
        overdue_task_records = [
            task
            for task in detail["tasks"]
            if task["status"] not in TERMINAL_TASK_STATUSES and task["sla_status"] == SLA_STATUS_OVERDUE
        ]
        if submission_record["submission_sla_status"] == SLA_STATUS_OVERDUE:
            overdue_submissions += 1
            queued_events += len(_queue_submission_overdue(service, actor, submission_record))
        if current_approval and current_approval["sla_status"] == SLA_STATUS_OVERDUE:
            overdue_approvals += 1
            queued_events += len(_queue_approval_overdue(service, actor, submission_record, current_approval))
        for task in overdue_task_records:
            overdue_tasks += 1
            queued_events += len(_queue_task_overdue(service, actor, submission_record, task))
    result = {
        "scanned_submissions": len(submissions),
        "overdue_submissions": overdue_submissions,
        "overdue_approvals": overdue_approvals,
        "overdue_tasks": overdue_tasks,
        "queued_events": queued_events,
    }
    service.repository._create_audit_event("operations", "sla_scan", "RUN", actor, changes=result)
    return result


def _queue_submission_overdue(service, actor: ActorContext, submission: dict[str, object]) -> list[dict[str, object]]:
    return service.notification_service.queue_events(
        trigger_event=NOTIFICATION_TRIGGER_SUBMISSION_OVERDUE,
        entity_type="submission_instance",
        entity_id=str(submission["id"]),
        actor=actor,
        context={
            "report_name": submission["report_name"],
            "submission_id": submission["submission_id"],
            "current_step_name": submission.get("current_step_name"),
            "current_owner_name": submission.get("current_owner_name"),
            "due_date": submission["due_to_state"],
            "sla_status": submission["submission_sla_status"],
        },
    )


def _queue_approval_overdue(service, actor: ActorContext, submission: dict[str, object], approval: dict[str, object]) -> list[dict[str, object]]:
    return service.notification_service.queue_events(
        trigger_event=NOTIFICATION_TRIGGER_APPROVAL_OVERDUE,
        entity_type="approval_assignment",
        entity_id=str(approval["id"]),
        actor=actor,
        context={
            "report_name": submission["report_name"],
            "submission_id": submission["submission_id"],
            "approval_step": approval["workflow_step_name"],
            "approver_name": approval["assignee_name"],
            "due_date": approval.get("due_at"),
            "sla_status": approval["sla_status"],
        },
    )


def _queue_task_overdue(service, actor: ActorContext, submission: dict[str, object], task: dict[str, object]) -> list[dict[str, object]]:
    return service.notification_service.queue_events(
        trigger_event=NOTIFICATION_TRIGGER_TASK_OVERDUE,
        entity_type="submission_task",
        entity_id=str(task["id"]),
        actor=actor,
        context={
            "report_name": submission["report_name"],
            "submission_id": submission["submission_id"],
            "task_name": task["task_name"],
            "assignee": task["assignee"],
            "due_date": task["due_date"],
            "sla_status": task["sla_status"],
        },
    )


__all__ = ["run_sla_scan"]
