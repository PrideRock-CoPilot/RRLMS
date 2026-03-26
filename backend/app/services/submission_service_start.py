# Breadcrumbs: backend > app > services > submission service start
# Purpose: Own submission creation and due-date recalculation helpers for the service layer.
# Public contract: Exports submission-start helpers used by the submission service facade.
from __future__ import annotations

from typing import Any
from uuid import uuid4

from ..domain.constants import (
    NOTIFICATION_TRIGGER_SUBMISSION_CREATED,
    ROLE_ANALYST,
    SLA_STATUS_OVERDUE,
    TASK_STATUS_COMPLETED,
    WORKFLOW_ANALYST_PRODUCTION,
)
from ..lib.auth import ActorContext
from ..lib.url_validation import validate_artifact_url
from ..repositories.base import utc_now_iso
from .submission_record_builders import (
    assigned_analyst,
    build_artifact_records,
    build_comment_records,
    build_initial_task_records,
)
from .submission_service_packages import holiday_dates_for_state
from .submission_timeline import build_schedule_from_due_to_state, build_submission_schedule, parse_date, risk_level, utc_today
from .submission_workflow import progress_workflow


# Section: submission start and schedule helpers

def start_submission(service, report_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
    service.authorization_service.ensure_minimum_role(actor, ROLE_ANALYST, detail="Analyst role is required to start submissions")
    if payload.get("artifact_url"):
        validate_artifact_url(str(payload["artifact_url"]))
    report_definition = service.repository.get_report_runtime_definition(report_id, user_token=actor.user_token)
    if not report_definition:
        return None
    submission_id = service.repository._next_submission_id()
    schedule = build_submission_schedule(
        report=report_definition,
        payload=payload,
        workflow_timeline=report_definition.get("workflow_timeline") or {},
        sla_profile=service.repository.get_sla_profile(report_definition.get("sla_profile_id"), user_token=actor.user_token),
        holiday_dates=holiday_dates_for_state(service, report_definition.get("state"), {}, user_token=actor.user_token),
    )
    today = utc_today()
    now_iso = utc_now_iso()
    analyst_name = assigned_analyst(report_definition, actor.actor_name)
    submission_record = {
        "id": submission_id,
        "submission_id": submission_id,
        "report_id": report_id,
        "report_name": report_definition["report_name"],
        "payor": report_definition["payor"],
        "state": report_definition["state"],
        "lob": report_definition["lob"],
        "regulatory_body": report_definition["regulatory_body"],
        "frequency": report_definition["frequency"],
        "period_start": payload.get("period_start"),
        "period_end": payload.get("period_end"),
        "workflow_state": WORKFLOW_ANALYST_PRODUCTION,
        "internal_data_ready": schedule.internal_data_ready.isoformat(),
        "idd": schedule.idd.isoformat(),
        "due_to_plan": schedule.due_to_plan.isoformat(),
        "due_to_state": schedule.due_to_state.isoformat(),
        "submitted_date": None,
        "assigned_analyst": analyst_name,
        "risk_level": risk_level(schedule.due_to_state, today),
        "days_until_due": (schedule.due_to_state - today).days,
        "report_format": payload.get("report_format") or (report_definition.get("report_formats") or [""])[0],
        "layout_version": report_definition.get("layout_version") or "",
        "status": "Overdue" if risk_level(schedule.due_to_state, today) == SLA_STATUS_OVERDUE else "Open",
        "created_at": now_iso,
        "created_by": actor.actor_name,
        "updated_at": now_iso,
        "is_active": 1,
    }
    task_records = build_initial_task_records(
        submission_id=submission_id,
        report_name=report_definition["report_name"],
        assigned_analyst_name=analyst_name,
        schedule=schedule,
        workflow_steps=report_definition.get("workflow_steps", []),
    )
    service.repository.create_submission_bundle(
        submission_record=submission_record,
        task_records=task_records,
        artifact_records=build_artifact_records(submission_id=submission_id, payload=payload, actor_name=actor.actor_name, report_name=report_definition["report_name"]),
        comment_records=build_comment_records(submission_id=submission_id, payload=payload, actor_name=actor.actor_name, actor_role=actor.actor_role),
        activity_records=[
            {
                "id": f"ACT-{uuid4().hex[:8].upper()}",
                "submission_id": submission_id,
                "action": "Submission Created",
                "actor": actor.actor_name,
                "timestamp": now_iso,
                "details": f"Created submission for {report_definition['report_name']}",
                "is_active": 1,
            }
        ],
        actor=actor,
    )
    service.approval_runtime.instantiate_initial_groups(submission_record, report_definition, actor)
    for task in task_records:
        if task.get("status") == TASK_STATUS_COMPLETED and task.get("step_order") is not None:
            progress_workflow(service=service, submission_id=submission_id, completed_step_order=task["step_order"], actor=actor)
    context = {
        "report_name": report_definition["report_name"],
        "submission_id": submission_id,
        "payor": report_definition["payor"],
        "state": report_definition["state"],
        "due_date": schedule.due_to_state.isoformat(),
    }
    service.notification_service.queue_events(
        trigger_event=NOTIFICATION_TRIGGER_SUBMISSION_CREATED,
        entity_type="submission_instance",
        entity_id=submission_id,
        actor=actor,
        context=context,
    )
    return _build_submission_start_result(
        submission_record=submission_record,
        task_records=task_records,
        workflow_steps=report_definition.get("workflow_steps", []),
    )


def _build_submission_start_result(
    *,
    submission_record: dict[str, Any],
    task_records: list[dict[str, Any]],
    workflow_steps: list[dict[str, Any]],
) -> dict[str, Any]:
    approval_steps = [
        step for step in workflow_steps if str(step.get("step_type") or "").upper() == "APPROVAL"
    ]
    email_steps = [
        step for step in approval_steps if bool(step.get("send_email", True))
    ]
    return {
        "submission": {
            "id": submission_record["id"],
            "submission_id": submission_record["submission_id"],
            "report_id": submission_record["report_id"],
            "report_name": submission_record["report_name"],
            "workflow_state": submission_record["workflow_state"],
            "due_to_state": submission_record["due_to_state"],
            "assigned_analyst": submission_record["assigned_analyst"],
            "status": submission_record["status"],
        },
        "bootstrap": {
            "task_count": len(task_records),
            "approval_step_count": len(approval_steps),
            "email_step_count": len(email_steps),
            "workflow_step_names": [
                str(step.get("step_name") or "Workflow Step")
                for step in workflow_steps
            ],
        },
    }


def create_resubmission(service, submission: dict[str, Any], payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
    metadata = payload.get("metadata", {})
    detail = start_submission(
        service,
        submission["report_id"],
        {
            "period_start": metadata.get("period_start") or submission["period_start"],
            "period_end": metadata.get("period_end") or submission["period_end"],
            "report_format": metadata.get("report_format") or submission.get("report_format") or "",
            "submission_date": metadata.get("submission_date") or submission.get("due_to_state"),
            "comments": metadata.get("comments") or f"Resubmission created from {submission['submission_id']}",
            "artifact_url": metadata.get("artifact_url"),
            "artifact_name": metadata.get("artifact_name"),
        },
        actor,
    )
    if detail:
        service.repository.add_submission_activity(
            detail["submission"]["id"],
            "Resubmission Created",
            actor.actor_name,
            f"Created from parent submission {submission['submission_id']}",
            user_token=actor.user_token,
        )
    return detail


def update_submission_due_dates(service, submission: dict[str, Any], due_to_state_value: str, actor: ActorContext) -> None:
    schedule = build_schedule_from_due_to_state(
        due_to_state=parse_date(due_to_state_value),
        holiday_dates=holiday_dates_for_state(service, submission.get("state"), {}, user_token=actor.user_token),
        analyst_days=4,
        manager_days=2,
        compliance_days=0,
        final_days=1,
        buffer_days=1,
    )
    today = utc_today()
    submission["due_to_state"] = schedule.due_to_state.isoformat()
    submission["due_to_plan"] = schedule.due_to_plan.isoformat()
    submission["idd"] = schedule.idd.isoformat()
    submission["internal_data_ready"] = schedule.internal_data_ready.isoformat()
    submission["days_until_due"] = (schedule.due_to_state - today).days
    submission["risk_level"] = risk_level(schedule.due_to_state, today)
    if submission.get("status") != "Completed":
        submission["status"] = "Overdue" if submission["risk_level"] == SLA_STATUS_OVERDUE else "Open"
    submission["updated_at"] = utc_now_iso()
    service.repository.save_submission_instance(submission, actor)


__all__ = ["create_resubmission", "start_submission", "update_submission_due_dates"]
