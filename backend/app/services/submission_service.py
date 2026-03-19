from __future__ import annotations

from calendar import monthrange
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from typing import Any
from uuid import uuid4

from fastapi import HTTPException

from ..domain.constants import (
    APPROVAL_APPROVED,
    APPROVAL_PENDING,
    APPROVAL_REJECTED,
    NOTIFICATION_TRIGGER_APPROVAL_NEEDED,
    NOTIFICATION_TRIGGER_APPROVAL_OVERDUE,
    NOTIFICATION_TRIGGER_APPROVAL_RECORDED,
    NOTIFICATION_TRIGGER_SUBMISSION_CREATED,
    NOTIFICATION_TRIGGER_SUBMISSION_OVERDUE,
    NOTIFICATION_TRIGGER_TASK_OVERDUE,
    ROLE_ANALYST,
    ROLE_MANAGER,
    SLA_STATUS_AT_RISK,
    SLA_STATUS_COMPLETED,
    SLA_STATUS_NORMAL,
    SLA_STATUS_OVERDUE,
    SLA_STATUS_REJECTED,
    SUBMISSION_ACTION_CLOSE,
    SUBMISSION_ACTION_ACCEPTED_BY_STATE,
    SUBMISSION_ACTION_EXTENSION_APPROVED,
    SUBMISSION_ACTION_EXTENSION_REQUESTED,
    SUBMISSION_ACTION_RETURNED_BY_STATE,
    SUBMISSION_ACTION_RESUBMISSION_CREATED,
    SUBMISSION_ACTION_SANCTION_RECORDED,
    SUBMISSION_ACTION_SUBMITTED_TO_STATE,
    TASK_STATUS_CANCELLED,
    TASK_STATUS_COMPLETED,
    TASK_STATUS_TODO,
    WORKFLOW_ACCEPTED_BY_STATE,
    WORKFLOW_ANALYST_PRODUCTION,
    WORKFLOW_BUSINESS_OWNER_REVIEW,
    WORKFLOW_CLOSED,
    WORKFLOW_PLAN_APPROVAL,
    WORKFLOW_READY_TO_SUBMIT,
    WORKFLOW_REGULATORY_REVIEW,
    WORKFLOW_RETURNED_BY_STATE,
    WORKFLOW_SUBMITTED_TO_STATE,
    WORKFLOW_SUBMITTED,
)
from ..lib.auth import ActorContext
from ..lib.url_validation import validate_artifact_url
from ..repositories.base import utc_now_iso
from ..repositories.rrlms_repository import RrlmsRepository
from ..sql import table_names as tables
from .authorization_service import AuthorizationService
from .notification_service import NotificationService


WORKFLOW_SEQUENCE = (
    WORKFLOW_ANALYST_PRODUCTION,
    WORKFLOW_REGULATORY_REVIEW,
    WORKFLOW_BUSINESS_OWNER_REVIEW,
    WORKFLOW_PLAN_APPROVAL,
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


@dataclass(frozen=True)
class SubmissionSchedule:
    due_to_state: date
    due_to_plan: date
    idd: date
    internal_data_ready: date


class SubmissionService:
    def __init__(
        self,
        repository: RrlmsRepository,
        authorization_service: AuthorizationService,
        notification_service: NotificationService,
    ):
        self.repository = repository
        self.authorization_service = authorization_service
        self.notification_service = notification_service

    def list_submissions(
        self,
        filters: dict[str, Any] | None = None,
        actor: ActorContext | None = None,
    ) -> list[dict[str, Any]]:
        if actor is None:
            raise ValueError("Actor context is required for submission listing")
        packages = self._build_submission_packages(
            self.repository.list_submissions(filters, user_token=actor.user_token),
            user_token=actor.user_token,
        )
        visible_packages = self._visible_submission_packages(packages, actor)
        return [package["submission"] for package in visible_packages]

    def get_submission_detail(self, submission_id: str, actor: ActorContext) -> dict[str, Any] | None:
        detail = self.repository.get_submission_detail(
            submission_id,
            user_token=actor.user_token,
        )
        if not detail:
            return None
        enriched = self._enrich_submission_detail(detail, user_token=actor.user_token)
        self.authorization_service.ensure_submission_visible(
            actor,
            enriched["submission"],
            approval_steps=enriched.get("approval_steps"),
        )
        return enriched

    def get_dashboard(self, actor: ActorContext) -> dict[str, Any]:
        self.authorization_service.ensure_access_granted(actor)
        packages = self._build_submission_packages(
            self.repository.list_submissions(user_token=actor.user_token),
            user_token=actor.user_token,
        )
        packages = self._visible_submission_packages(packages, actor)
        pending_approvals = self._pending_approval_items_from_packages(packages, actor)
        open_submissions = [
            package["submission"]
            for package in packages
            if package["submission"]["submission_sla_status"] not in {SLA_STATUS_COMPLETED, SLA_STATUS_REJECTED}
        ]

        metrics = {
            "my_pending_approvals": len(pending_approvals),
            "overdue_approvals": len(
                [package for package in packages if package["submission"]["approval_sla_status"] == SLA_STATUS_OVERDUE]
            ),
            "overdue_tasks": len(
                [
                    task
                    for package in packages
                    for task in package["tasks"]
                    if task["status"] not in TERMINAL_TASK_STATUSES and task["sla_status"] == SLA_STATUS_OVERDUE
                ]
            ),
            "overdue_submissions": len(
                [submission for submission in open_submissions if submission["submission_sla_status"] == SLA_STATUS_OVERDUE]
            ),
            "upcoming_deadlines": len(
                [
                    submission
                    for submission in open_submissions
                    if submission.get("next_due_at")
                    and 0 <= self._days_until(self._parse_date(submission["next_due_at"])) <= 7
                ]
            ),
        }

        workload: dict[str, int] = {}
        backlog: dict[str, int] = {}
        for package in packages:
            submission = package["submission"]
            if submission["submission_sla_status"] not in {SLA_STATUS_COMPLETED, SLA_STATUS_REJECTED}:
                workload[submission["state"]] = workload.get(submission["state"], 0) + 1
            for task in package["tasks"]:
                if task["status"] in TERMINAL_TASK_STATUSES:
                    continue
                backlog[submission["state"]] = backlog.get(submission["state"], 0) + 1

        upcoming_deadlines = sorted(
            [
                {
                    "id": submission["id"],
                    "submission_id": submission["submission_id"],
                    "report_name": submission["report_name"],
                    "current_step_name": submission.get("current_step_name") or submission["workflow_state"],
                    "current_owner_name": submission.get("current_owner_name") or submission["assigned_analyst"],
                    "next_due_at": submission.get("next_due_at"),
                    "submission_sla_status": submission["submission_sla_status"],
                    "approval_sla_status": submission["approval_sla_status"],
                    "task_sla_status": submission["task_sla_status"],
                }
                for submission in open_submissions
                if submission.get("next_due_at")
            ],
            key=lambda item: item["next_due_at"],
        )[:6]

        return {
            "auth": {
                "actor_name": actor.actor_name,
                "actor_role": actor.actor_role,
                "actor_email": actor.actor_email,
                "auth_mode": actor.auth_mode,
            },
            "metrics": metrics,
            "workload_by_state": [{"state": key, "count": value} for key, value in sorted(workload.items())],
            "task_backlog_by_state": [{"state": key, "open_tasks": value} for key, value in sorted(backlog.items())],
            "pending_approvals": pending_approvals[:6],
            "upcoming_deadlines": upcoming_deadlines,
        }

    def list_pending_approvals(self, actor: ActorContext) -> list[dict[str, Any]]:
        packages = self._build_submission_packages(
            self.repository.list_submissions(user_token=actor.user_token),
            user_token=actor.user_token,
        )
        packages = self._visible_submission_packages(packages, actor)
        return self._pending_approval_items_from_packages(packages, actor)

    def add_submission_task(
        self,
        submission_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        self._require_visible_submission_record(submission_id, actor)
        detail = self.repository.add_submission_task(submission_id, payload, actor)
        return self._enrich_submission_detail(detail, user_token=actor.user_token) if detail else None

    def update_submission_task(
        self,
        submission_id: str,
        task_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        self._require_visible_submission_record(submission_id, actor)
        # Get the task before updating to check step_order
        tasks = self.repository.list_submission_tasks(
            submission_id,
            user_token=actor.user_token,
        )
        task = next((t for t in tasks if t["id"] == task_id), None)
        
        # Update the task
        detail = self.repository.update_submission_task(submission_id, task_id, payload, actor)
        
        # If task was completed and has a step_order, progress the workflow
        if (
            task
            and payload.get("status") == TASK_STATUS_COMPLETED
            and task.get("step_order") is not None
        ):
            self._progress_workflow(submission_id, task["step_order"], actor)
        
        return self._enrich_submission_detail(detail, user_token=actor.user_token) if detail else None

    def add_submission_artifact(
        self,
        submission_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        self._require_visible_submission_record(submission_id, actor)
        validate_artifact_url(str(payload.get("artifact_url") or ""))
        detail = self.repository.add_submission_artifact(submission_id, payload, actor)
        return self._enrich_submission_detail(detail, user_token=actor.user_token) if detail else None

    def archive_submission_artifact(
        self,
        submission_id: str,
        artifact_id: str,
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        self._require_visible_submission_record(submission_id, actor)
        detail = self.repository.archive_submission_artifact(submission_id, artifact_id, actor)
        return self._enrich_submission_detail(detail, user_token=actor.user_token) if detail else None

    def add_submission_comment(
        self,
        submission_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        self._require_visible_submission_record(submission_id, actor)
        detail = self.repository.add_submission_comment(submission_id, payload, actor)
        return self._enrich_submission_detail(detail, user_token=actor.user_token) if detail else None

    def start_submission(
        self,
        report_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        self.authorization_service.ensure_minimum_role(
            actor,
            ROLE_ANALYST,
            detail="Analyst role is required to start submissions",
        )
        if payload.get("artifact_url"):
            validate_artifact_url(str(payload["artifact_url"]))
        report = self.repository.get_report(report_id, user_token=actor.user_token)
        editor = self.repository.get_report_editor(report_id, user_token=actor.user_token)
        if not report or not editor:
            return None

        submission_id = self.repository._next_submission_id()
        schedule = self._build_schedule(
            report,
            editor,
            payload,
            user_token=actor.user_token,
        )
        today = self._today()
        assigned_analyst = self._assigned_analyst(report, actor)
        risk_level = self._risk_level(schedule.due_to_state, today)
        now_iso = utc_now_iso()

        submission_record = {
            "id": submission_id,
            "submission_id": submission_id,
            "report_id": report_id,
            "report_name": report["report_name"],
            "payor": report["payor"],
            "state": report["state"],
            "lob": report["lob"],
            "regulatory_body": report["regulatory_body"],
            "frequency": report["frequency"],
            "period_start": payload.get("period_start"),
            "period_end": payload.get("period_end"),
            "workflow_state": WORKFLOW_ANALYST_PRODUCTION,
            "internal_data_ready": schedule.internal_data_ready.isoformat(),
            "idd": schedule.idd.isoformat(),
            "due_to_plan": schedule.due_to_plan.isoformat(),
            "due_to_state": schedule.due_to_state.isoformat(),
            "submitted_date": None,
            "assigned_analyst": assigned_analyst,
            "risk_level": risk_level,
            "days_until_due": (schedule.due_to_state - today).days,
            "report_format": payload.get("report_format") or (report.get("report_formats") or [""])[0],
            "layout_version": report.get("layout_version") or "",
            "status": "Overdue" if risk_level == SLA_STATUS_OVERDUE else "Open",
            "created_at": now_iso,
            "created_by": actor.actor_name,
            "updated_at": now_iso,
            "is_active": 1,
        }

        task_records = self._build_task_records(
            submission_id=submission_id,
            report_name=report["report_name"],
            assigned_analyst=assigned_analyst,
            schedule=schedule,
            workflow_steps=editor.get("workflow_steps", []),
        )
        approval_records = self._build_approval_records(
            submission_id=submission_id,
            approval_path=editor.get("approval_path", []),
            workflow_steps=editor.get("workflow_steps", []),
            actor=actor,
        )
        artifact_records = self._build_artifact_records(
            submission_id=submission_id,
            payload=payload,
            actor=actor,
            report_name=report["report_name"],
        )
        comment_records = self._build_comment_records(
            submission_id=submission_id,
            payload=payload,
            actor=actor,
        )
        activity_records = [
            {
                "id": f"ACT-{uuid4().hex[:8].upper()}",
                "submission_id": submission_id,
                "action": "Submission Created",
                "actor": actor.actor_name,
                "timestamp": now_iso,
                "details": f"Created submission for {report['report_name']}",
                "is_active": 1,
            }
        ]

        detail = self.repository.create_submission_bundle(
            submission_record=submission_record,
            task_records=task_records,
            approval_records=approval_records,
            artifact_records=artifact_records,
            comment_records=comment_records,
            activity_records=activity_records,
            actor=actor,
        )

        # Progress workflow for any auto-completed initial tasks
        for task in task_records:
            if task.get("status") == TASK_STATUS_COMPLETED and task.get("step_order") is not None:
                self._progress_workflow(submission_id, task["step_order"], actor)

        notification_context = {
            "report_name": report["report_name"],
            "submission_id": submission_id,
            "payor": report["payor"],
            "state": report["state"],
            "due_date": schedule.due_to_state.isoformat(),
        }
        self.notification_service.queue_events(
            trigger_event=NOTIFICATION_TRIGGER_SUBMISSION_CREATED,
            entity_type="submission_instance",
            entity_id=submission_id,
            actor=actor,
            context=notification_context,
        )
        if approval_records:
            first_pending = approval_records[0]
            self.notification_service.queue_events(
                trigger_event=NOTIFICATION_TRIGGER_APPROVAL_NEEDED,
                entity_type="submission_approval",
                entity_id=first_pending["id"],
                actor=actor,
                context={
                    **notification_context,
                    "approver_name": first_pending["approver_name"],
                    "approval_step": first_pending["step_name"],
                },
            )
        return self._enrich_submission_detail(detail, user_token=actor.user_token)

    def apply_approval_action(
        self,
        submission_id: str,
        approval_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        submission = self.repository.get_submission_instance(
            submission_id,
            user_token=actor.user_token,
        )
        approval = self.repository.get_submission_approval(
            submission_id,
            approval_id,
            user_token=actor.user_token,
        )
        if not submission or not approval:
            return None

        approvals = self.repository.list_submission_approvals(
            submission_id,
            user_token=actor.user_token,
        )
        self.authorization_service.ensure_submission_visible(
            actor,
            submission,
            approval_steps=approvals,
        )
        current_pending = next((item for item in approvals if item["status"] == APPROVAL_PENDING), None)
        if not current_pending or current_pending["id"] != approval_id:
            raise HTTPException(status_code=409, detail="Only the current approval step can be actioned")
        if approval["status"] != APPROVAL_PENDING:
            raise HTTPException(status_code=409, detail="Approval step has already been actioned")

        self.authorization_service.ensure_submission_approval_access(actor, submission, approval)

        decision = payload.get("decision", APPROVAL_APPROVED)
        approval["status"] = decision
        approval["approved_at"] = utc_now_iso()
        approval["comments"] = payload.get("comments", "")
        self.repository.save_submission_approval(approval, actor)

        # If approval was approved and has a step_order, progress the workflow
        if decision == APPROVAL_APPROVED and approval.get("step_order") is not None:
            self._progress_workflow(submission_id, approval["step_order"], actor)

        approvals = self.repository.list_submission_approvals(
            submission_id,
            user_token=actor.user_token,
        )
        if any(item["status"] != APPROVAL_APPROVED for item in approvals):
            if any(item["status"] == APPROVAL_REJECTED for item in approvals):
                submission["workflow_state"] = WORKFLOW_CLOSED
                submission["status"] = "Closed"
            else:
                next_pending = next((item for item in approvals if item["status"] == APPROVAL_PENDING), None)
                if next_pending:
                    submission["workflow_state"] = self._workflow_state_for_step(
                        int(next_pending.get("step_order") or 1)
                    )
        else:
            submission["workflow_state"] = WORKFLOW_READY_TO_SUBMIT
            submission["status"] = "Ready to Submit"

        submission["updated_at"] = utc_now_iso()
        self.repository.save_submission_instance(submission, actor)
        self.repository.add_submission_activity(
            submission_id,
            "Approval Step Completed",
            actor.actor_name,
            f"{decision}: {approval['step_name']}",
            user_token=actor.user_token,
        )
        self.repository._create_audit_event(
            "submission_instance",
            submission_id,
            "STATE_TRANSITION",
            actor,
            changes=payload,
        )

        self.notification_service.queue_events(
            trigger_event=NOTIFICATION_TRIGGER_APPROVAL_RECORDED,
            entity_type="submission_approval",
            entity_id=approval_id,
            actor=actor,
            context={
                "report_name": submission["report_name"],
                "submission_id": submission["submission_id"],
                "approver_name": approval["approver_name"],
                "approval_step": approval["step_name"],
                "decision": decision,
            },
        )
        next_pending = next((item for item in approvals if item["status"] == APPROVAL_PENDING), None)
        if next_pending:
            self.notification_service.queue_events(
                trigger_event=NOTIFICATION_TRIGGER_APPROVAL_NEEDED,
                entity_type="submission_approval",
                entity_id=next_pending["id"],
                actor=actor,
                context={
                    "report_name": submission["report_name"],
                    "submission_id": submission["submission_id"],
                    "approver_name": next_pending["approver_name"],
                    "approval_step": next_pending["step_name"],
                },
            )
        return self.get_submission_detail(submission_id, actor)

    def apply_submission_action(
        self,
        submission_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        submission = self.repository.get_submission_instance(
            submission_id,
            user_token=actor.user_token,
        )
        if not submission:
            return None

        self.authorization_service.ensure_submission_action_access(
            actor,
            submission,
            minimum_role=ROLE_MANAGER,
        )

        action = str(payload.get("action") or "")
        action_payload = dict(payload)
        metadata = dict(action_payload.get("metadata") or {})
        effective_date = str(action_payload.get("effective_date") or self._today().isoformat())

        if action in {SUBMISSION_ACTION_EXTENSION_REQUESTED, SUBMISSION_ACTION_EXTENSION_APPROVED}:
            due_date = metadata.get("new_due_to_state") or action_payload.get("effective_date")
            if due_date:
                self._update_submission_due_dates(submission, str(due_date), actor)
                metadata["new_due_to_state"] = str(due_date)
        elif action == SUBMISSION_ACTION_SUBMITTED_TO_STATE:
            submission["workflow_state"] = WORKFLOW_SUBMITTED_TO_STATE
            submission["status"] = "Submitted to State"
            submission["submitted_date"] = effective_date
            submission["updated_at"] = utc_now_iso()
            self.repository.save_submission_instance(submission, actor)
            metadata.setdefault("submitted_to_state_at", effective_date)
        elif action == SUBMISSION_ACTION_RETURNED_BY_STATE:
            submission["workflow_state"] = WORKFLOW_RETURNED_BY_STATE
            submission["status"] = "Returned by State"
            submission["updated_at"] = utc_now_iso()
            self.repository.save_submission_instance(submission, actor)
            metadata.setdefault("returned_by_state_at", effective_date)
        elif action == SUBMISSION_ACTION_ACCEPTED_BY_STATE:
            submission["workflow_state"] = WORKFLOW_ACCEPTED_BY_STATE
            submission["status"] = "Completed"
            submission["submitted_date"] = submission.get("submitted_date") or effective_date
            submission["updated_at"] = utc_now_iso()
            self.repository.save_submission_instance(submission, actor)
            metadata.setdefault("accepted_by_state_at", effective_date)
        elif action == SUBMISSION_ACTION_CLOSE:
            submission["workflow_state"] = WORKFLOW_CLOSED
            submission["status"] = "Closed"
            submission["updated_at"] = utc_now_iso()
            self.repository.save_submission_instance(submission, actor)
        elif action == SUBMISSION_ACTION_SANCTION_RECORDED:
            self.repository.add_submission_activity(
                submission_id,
                "Sanction Recorded",
                actor.actor_name,
                action_payload.get("comments") or action_payload.get("reason") or "Sanction recorded",
                user_token=actor.user_token,
            )
        elif action == SUBMISSION_ACTION_RESUBMISSION_CREATED:
            resubmission = self._create_resubmission(submission, action_payload, actor)
            if resubmission:
                metadata["related_submission_id"] = resubmission["submission"]["id"]
                metadata["related_submission_display_id"] = resubmission["submission"]["submission_id"]

        action_payload["metadata"] = metadata
        self.repository.record_submission_action(submission_id, action_payload, actor)

        self.repository.add_submission_activity(
            submission_id,
            self._submission_action_title(action),
            actor.actor_name,
            action_payload.get("comments") or action_payload.get("reason") or action,
            user_token=actor.user_token,
        )
        return self.get_submission_detail(submission_id, actor)

    def run_sla_scan(self, actor: ActorContext) -> dict[str, Any]:
        overdue_submissions = 0
        overdue_approvals = 0
        overdue_tasks = 0
        queued_events = 0

        submissions = self.list_submissions({}, actor)
        for submission in submissions:
            detail = self.get_submission_detail(submission["id"], actor)
            if not detail:
                continue

            submission_record = detail["submission"]
            current_approval = next((step for step in detail["approval_steps"] if step.get("is_current_step")), None)
            overdue_task_records = [
                task
                for task in detail["tasks"]
                if task["status"] not in TERMINAL_TASK_STATUSES and task["sla_status"] == SLA_STATUS_OVERDUE
            ]

            if submission_record["submission_sla_status"] == SLA_STATUS_OVERDUE:
                overdue_submissions += 1
                queued_events += len(
                    self.notification_service.queue_events(
                        trigger_event=NOTIFICATION_TRIGGER_SUBMISSION_OVERDUE,
                        entity_type="submission_instance",
                        entity_id=submission_record["id"],
                        actor=actor,
                        context={
                            "report_name": submission_record["report_name"],
                            "submission_id": submission_record["submission_id"],
                            "current_step_name": submission_record.get("current_step_name"),
                            "current_owner_name": submission_record.get("current_owner_name"),
                            "due_date": submission_record["due_to_state"],
                            "sla_status": submission_record["submission_sla_status"],
                        },
                    )
                )
            if current_approval and current_approval["sla_status"] == SLA_STATUS_OVERDUE:
                overdue_approvals += 1
                queued_events += len(
                    self.notification_service.queue_events(
                        trigger_event=NOTIFICATION_TRIGGER_APPROVAL_OVERDUE,
                        entity_type="submission_approval",
                        entity_id=current_approval["id"],
                        actor=actor,
                        context={
                            "report_name": submission_record["report_name"],
                            "submission_id": submission_record["submission_id"],
                            "approval_step": current_approval["step_name"],
                            "approver_name": current_approval["approver_name"],
                            "due_date": current_approval.get("due_date"),
                            "sla_status": current_approval["sla_status"],
                        },
                    )
                )
            for task in overdue_task_records:
                overdue_tasks += 1
                queued_events += len(
                    self.notification_service.queue_events(
                        trigger_event=NOTIFICATION_TRIGGER_TASK_OVERDUE,
                        entity_type="submission_task",
                        entity_id=task["id"],
                        actor=actor,
                        context={
                            "report_name": submission_record["report_name"],
                            "submission_id": submission_record["submission_id"],
                            "task_name": task["task_name"],
                            "assignee": task["assignee"],
                            "due_date": task["due_date"],
                            "sla_status": task["sla_status"],
                        },
                    )
                )

        result = {
            "scanned_submissions": len(submissions),
            "overdue_submissions": overdue_submissions,
            "overdue_approvals": overdue_approvals,
            "overdue_tasks": overdue_tasks,
            "queued_events": queued_events,
        }
        self.repository._create_audit_event("operations", "sla_scan", "RUN", actor, changes=result)
        return result

    def _create_resubmission(
        self,
        submission: dict[str, Any],
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        metadata = payload.get("metadata", {})
        detail = self.start_submission(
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
            self.repository.add_submission_activity(
                detail["submission"]["id"],
                "Resubmission Created",
                actor.actor_name,
                f"Created from parent submission {submission['submission_id']}",
                user_token=actor.user_token,
            )
        return detail

    def _update_submission_due_dates(
        self,
        submission: dict[str, Any],
        due_to_state_value: str,
        actor: ActorContext,
    ) -> None:
        due_to_state = self._parse_date(due_to_state_value)
        holiday_dates = {
            self._parse_date(row["holiday_date"])
            for row in self.repository.list_holiday_rows(
                submission.get("state"),
                user_token=actor.user_token,
            )
        }
        schedule = SubmissionSchedule(
            due_to_state=due_to_state,
            due_to_plan=self._subtract_business_days(due_to_state, 2, holiday_dates),
            idd=self._subtract_business_days(due_to_state, 4, holiday_dates),
            internal_data_ready=self._subtract_business_days(due_to_state, 8, holiday_dates),
        )
        today = self._today()
        submission["due_to_state"] = schedule.due_to_state.isoformat()
        submission["due_to_plan"] = schedule.due_to_plan.isoformat()
        submission["idd"] = schedule.idd.isoformat()
        submission["internal_data_ready"] = schedule.internal_data_ready.isoformat()
        submission["days_until_due"] = (schedule.due_to_state - today).days
        submission["risk_level"] = self._risk_level(schedule.due_to_state, today)
        if submission.get("status") != "Completed":
            submission["status"] = "Overdue" if submission["risk_level"] == SLA_STATUS_OVERDUE else "Open"
        submission["updated_at"] = utc_now_iso()
        self.repository.save_submission_instance(submission, actor)

    def _build_submission_packages(
        self,
        submissions: list[dict[str, Any]],
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        if not submissions:
            return []

        submission_ids = {submission["id"] for submission in submissions}
        tasks_by_submission: dict[str, list[dict[str, Any]]] = {}
        for task in self.repository.list_active_submission_tasks(user_token=user_token):
            if task["submission_id"] in submission_ids:
                tasks_by_submission.setdefault(task["submission_id"], []).append(task)

        approvals_by_submission: dict[str, list[dict[str, Any]]] = {}
        for approval in self.repository.list_active_submission_approvals(user_token=user_token):
            if approval["submission_id"] in submission_ids:
                approvals_by_submission.setdefault(approval["submission_id"], []).append(approval)

        actions_by_submission: dict[str, list[dict[str, Any]]] = {}
        for action in self.repository.list_active_submission_actions(user_token=user_token):
            if action["submission_id"] in submission_ids:
                actions_by_submission.setdefault(action["submission_id"], []).append(action)

        alert_counts = self._alert_counts_by_submission(
            submission_ids=submission_ids,
            tasks_by_submission=tasks_by_submission,
            approvals_by_submission=approvals_by_submission,
            notification_events=self.repository.list_notification_events(user_token=user_token),
        )

        report_editor_cache: dict[str, dict[str, Any] | None] = {}
        holiday_cache: dict[str, set[date]] = {}
        packages: list[dict[str, Any]] = []
        for submission in submissions:
            enriched_submission, enriched_tasks, enriched_approvals = self._enrich_submission_parts(
                submission=submission,
                tasks=tasks_by_submission.get(submission["id"], []),
                approvals=approvals_by_submission.get(submission["id"], []),
                actions=actions_by_submission.get(submission["id"], []),
                alert_count=alert_counts.get(submission["id"], 0),
                report_editor_cache=report_editor_cache,
                holiday_cache=holiday_cache,
                user_token=user_token,
            )
            packages.append(
                {
                    "submission": enriched_submission,
                    "tasks": enriched_tasks,
                    "approval_steps": enriched_approvals,
                    "actions": actions_by_submission.get(submission["id"], []),
                }
            )
        return packages

    def _enrich_submission_detail(
        self,
        detail: dict[str, Any],
        *,
        user_token: str | None = None,
    ) -> dict[str, Any]:
        submission = detail.get("submission")
        if not submission:
            return detail

        tasks = detail.get("tasks", [])
        approvals = detail.get("approval_steps", [])
        actions = detail.get("actions", [])
        alert_counts = self._alert_counts_by_submission(
            submission_ids={submission["id"]},
            tasks_by_submission={submission["id"]: tasks},
            approvals_by_submission={submission["id"]: approvals},
            notification_events=self.repository.list_notification_events(user_token=user_token),
        )
        report_editor_cache: dict[str, dict[str, Any] | None] = {}
        holiday_cache: dict[str, set[date]] = {}
        enriched_submission, enriched_tasks, enriched_approvals = self._enrich_submission_parts(
            submission=submission,
            tasks=tasks,
            approvals=approvals,
            actions=actions,
            alert_count=alert_counts.get(submission["id"], 0),
            report_editor_cache=report_editor_cache,
            holiday_cache=holiday_cache,
            user_token=user_token,
        )
        return {
            **detail,
            "submission": enriched_submission,
            "tasks": enriched_tasks,
            "approval_steps": enriched_approvals,
            "actions": actions,
        }

    def _pending_approval_items_from_packages(
        self,
        packages: list[dict[str, Any]],
        actor: ActorContext,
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
            if not self.authorization_service.can_access_submission_approval(actor, submission, current_approval):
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

    def _enrich_submission_parts(
        self,
        *,
        submission: dict[str, Any],
        tasks: list[dict[str, Any]],
        approvals: list[dict[str, Any]],
        actions: list[dict[str, Any]],
        alert_count: int,
        report_editor_cache: dict[str, dict[str, Any] | None],
        holiday_cache: dict[str, set[date]],
        user_token: str | None,
    ) -> tuple[dict[str, Any], list[dict[str, Any]], list[dict[str, Any]]]:
        today = self._today()
        submission_record = dict(submission)
        task_records = [dict(task) for task in tasks]
        approval_records = sorted(
            [dict(approval) for approval in approvals],
            key=lambda item: int(item.get("step_order") or 0),
        )
        action_records = [dict(action) for action in actions]

        due_to_state = self._parse_date(submission_record["due_to_state"])
        workflow_state = str(submission_record.get("workflow_state") or "")
        is_completed = (
            workflow_state in FINALIZED_WORKFLOW_STATES
            or submission_record.get("status") == "Completed"
        )
        has_rejection = any(item["status"] == APPROVAL_REJECTED for item in approval_records)
        submission_risk_level = SLA_STATUS_COMPLETED if is_completed else self._sla_status_for_due_date(due_to_state, today)
        submission_sla_status = (
            SLA_STATUS_COMPLETED
            if is_completed
            else SLA_STATUS_REJECTED
            if has_rejection
            else submission_risk_level
        )

        approval_due_dates = self._approval_due_dates(
            approvals=approval_records,
            submission=submission_record,
            report_editor_cache=report_editor_cache,
            holiday_cache=holiday_cache,
            user_token=user_token,
        )
        current_pending = next((item for item in approval_records if item["status"] == APPROVAL_PENDING), None)
        current_approval_due_date: date | None = None
        for approval_record in approval_records:
            deadline = approval_due_dates.get(approval_record["id"])
            if approval_record["status"] == APPROVAL_APPROVED:
                sla_status = SLA_STATUS_COMPLETED
            elif approval_record["status"] == APPROVAL_REJECTED:
                sla_status = SLA_STATUS_REJECTED
            else:
                sla_status = self._sla_status_for_due_date(deadline, today)
            approval_record["due_date"] = deadline.isoformat() if deadline else None
            approval_record["sla_status"] = sla_status
            approval_record["is_current_step"] = bool(current_pending and current_pending["id"] == approval_record["id"])
            if approval_record["is_current_step"] and deadline:
                current_approval_due_date = deadline

        open_task_due_dates: list[date] = []
        for task_record in task_records:
            deadline = self._parse_optional_date(task_record.get("due_date"))
            if task_record["status"] in TERMINAL_TASK_STATUSES:
                task_record["sla_status"] = SLA_STATUS_COMPLETED
                continue
            task_record["sla_status"] = self._sla_status_for_due_date(deadline, today)
            if deadline:
                open_task_due_dates.append(deadline)

        open_task_statuses = [task["sla_status"] for task in task_records if task["status"] not in TERMINAL_TASK_STATUSES]
        if open_task_statuses:
            task_sla_status = self._highest_sla_status(open_task_statuses)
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
            current_step_name = (
                "Ready to Submit"
                if workflow_state == WORKFLOW_READY_TO_SUBMIT
                else "Submitted to State"
            )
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

        submission_record["days_until_due"] = self._days_until(due_to_state)
        submission_record["risk_level"] = submission_risk_level
        submission_record["status"] = self._submission_status_label(
            submission_record=submission_record,
            submission_risk_level=submission_risk_level,
            has_rejection=has_rejection,
        )
        lifecycle_flag_action = next(
            (
                action
                for action in action_records
                if str(action.get("action_type") or "") in FLAGGED_LIFECYCLE_ACTIONS
            ),
            None,
        )
        submission_record["lifecycle_flagged"] = bool(
            lifecycle_flag_action or workflow_state == WORKFLOW_RETURNED_BY_STATE
        )
        submission_record["lifecycle_flag_reason"] = self._lifecycle_flag_reason(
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

    def _approval_due_dates(
        self,
        *,
        approvals: list[dict[str, Any]],
        submission: dict[str, Any],
        report_editor_cache: dict[str, dict[str, Any] | None],
        holiday_cache: dict[str, set[date]],
        user_token: str | None,
    ) -> dict[str, date]:
        if not approvals:
            return {}

        report_editor = self._report_editor(
            submission.get("report_id"),
            report_editor_cache,
            user_token=user_token,
        )
        workflow_timeline = (report_editor or {}).get("workflow_timeline") or {}
        holiday_dates = self._holiday_dates(
            submission.get("state"),
            holiday_cache,
            user_token=user_token,
        )
        due_to_state = self._parse_date(submission["due_to_state"])
        buffer_days = max(int(workflow_timeline.get("buffer_days") or 1), 0)
        allocations = self._approval_step_allocations(len(approvals), workflow_timeline)

        deadlines: dict[str, date] = {}
        remaining_days = buffer_days
        for approval_record, allocation in zip(reversed(approvals), reversed(allocations)):
            deadlines[approval_record["id"]] = self._subtract_business_days(due_to_state, remaining_days, holiday_dates)
            remaining_days += allocation
        return deadlines

    def _approval_step_allocations(self, step_count: int, workflow_timeline: dict[str, Any]) -> list[int]:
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

    def _alert_counts_by_submission(
        self,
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

    def _report_editor(
        self,
        report_id: str | None,
        report_editor_cache: dict[str, dict[str, Any] | None],
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        if not report_id:
            return None
        if report_id not in report_editor_cache:
            report_editor_cache[report_id] = self.repository.get_report_editor(
                report_id,
                user_token=user_token,
            )
        return report_editor_cache[report_id]

    def _holiday_dates(
        self,
        state: str | None,
        holiday_cache: dict[str, set[date]],
        *,
        user_token: str | None = None,
    ) -> set[date]:
        normalized_state = (state or "").strip().lower()
        if normalized_state not in holiday_cache:
            holiday_cache[normalized_state] = {
                self._parse_date(row["holiday_date"])
                for row in self.repository.list_holiday_rows(state, user_token=user_token)
            }
        return holiday_cache[normalized_state]

    def _assigned_analyst(self, report: dict[str, Any], actor: ActorContext) -> str:
        approval_path = report.get("approval_path") or []
        if approval_path:
            return approval_path[0].get("approver_name") or actor.actor_name
        return actor.actor_name

    def _build_schedule(
        self,
        report: dict[str, Any],
        editor: dict[str, Any],
        payload: dict[str, Any],
        *,
        user_token: str | None = None,
    ) -> SubmissionSchedule:
        due_to_state = self._resolve_due_to_state(report, payload)
        sla_profile = self.repository.get_sla_profile(
            report.get("sla_profile_id"),
            user_token=user_token,
        )
        workflow = editor.get("workflow_timeline") or {}
        holiday_dates = {
            self._parse_date(row["holiday_date"])
            for row in self.repository.list_holiday_rows(
                report.get("state"),
                user_token=user_token,
            )
        }

        analyst_days = int(
            workflow.get("analyst_start_days")
            or max(int((sla_profile or {}).get("submission_days") or 0), 5)
        )
        manager_days = int(
            workflow.get("manager_review_days")
            or max(int((sla_profile or {}).get("review_days") or 0), 2)
        )
        compliance_days = int(workflow.get("compliance_review_days") or 0)
        final_days = int(workflow.get("final_approval_days") or 1)
        buffer_days = int(workflow.get("buffer_days") or 1)

        due_to_plan = self._subtract_business_days(due_to_state, final_days + buffer_days, holiday_dates)
        idd = self._subtract_business_days(
            due_to_state,
            final_days + compliance_days + manager_days + buffer_days,
            holiday_dates,
        )
        internal_data_ready = self._subtract_business_days(
            due_to_state,
            analyst_days + manager_days + compliance_days + final_days + buffer_days,
            holiday_dates,
        )
        return SubmissionSchedule(
            due_to_state=due_to_state,
            due_to_plan=due_to_plan,
            idd=idd,
            internal_data_ready=internal_data_ready,
        )

    def _resolve_due_to_state(self, report: dict[str, Any], payload: dict[str, Any]) -> date:
        if payload.get("submission_date"):
            return self._parse_date(str(payload["submission_date"]))

        period_end = self._parse_date(str(payload.get("period_end") or self._today().isoformat()))
        due_day = report.get("due_day")
        if not due_day:
            return period_end

        if report.get("frequency") == "Annually":
            year = period_end.year + 1
            month = 1
        else:
            year = period_end.year
            month = period_end.month + 1
            if month == 13:
                year += 1
                month = 1

        return date(year, month, min(int(due_day), monthrange(year, month)[1]))

    def _progress_workflow(
        self,
        submission_id: str,
        completed_step_order: int,
        actor: ActorContext,
    ) -> None:
        """
        Progress the workflow by creating dependent steps after a step completes.
        
        When a task or approval completes, this method:
        1. Gets the submission's workflow_steps configuration
        2. Finds steps that depend on the completed step
        3. Verifies all dependencies for each candidate step are met
        4. Creates new task or approval records for ready steps
        """
        # Get submission and report editor
        submission = self.repository.get_submission_instance(
            submission_id,
            user_token=actor.user_token,
        )
        if not submission:
            return
        
        report_id = submission.get("report_id")
        if not report_id:
            return
        
        editor = self.repository.get_report_editor(report_id, user_token=actor.user_token)
        if not editor:
            return
        
        workflow_steps = editor.get("workflow_steps", [])
        if not workflow_steps:
            return  # No configured workflow
        
        # Get all existing tasks and approvals
        existing_tasks = self.repository.list_submission_tasks(
            submission_id,
            user_token=actor.user_token,
        )
        existing_approvals = self.repository.list_submission_approvals(
            submission_id,
            user_token=actor.user_token,
        )
        
        # Build a map of step_order -> completion status
        completed_steps = set()
        for task in existing_tasks:
            if task.get("status") in {TASK_STATUS_COMPLETED, TASK_STATUS_CANCELLED}:
                completed_steps.add(task.get("step_order"))
        for approval in existing_approvals:
            if approval.get("status") == APPROVAL_APPROVED:
                completed_steps.add(approval.get("step_order"))
        
        # Track which steps have already been instantiated
        instantiated_steps = set()
        for task in existing_tasks:
            instantiated_steps.add(task.get("step_order"))
        for approval in existing_approvals:
            instantiated_steps.add(approval.get("step_order"))
        
        # Find candidate steps that depend on the completed step
        candidates = []
        for step in workflow_steps:
            depends_on = step.get("depends_on_step")
            if depends_on == completed_step_order:
                # This step directly depends on the just-completed step
                candidates.append(step)
        
        # For each candidate, check if ALL dependencies are met
        now_iso = utc_now_iso()
        due_to_state = self._parse_date(submission["due_to_state"])
        
        for step in candidates:
            step_order = step.get("step_order")
            
            # Skip if already instantiated
            if step_order in instantiated_steps:
                continue
            
            # Check if all dependencies are complete
            # A step may have implicit dependencies based on step_order
            # For simplicity, we check the explicit depends_on_step
            depends_on = step.get("depends_on_step")
            if depends_on and depends_on not in completed_steps:
                continue  # Dependency not yet complete
            
            # Create the step based on its type
            step_type = step.get("step_type")
            sla_days = step.get("sla_days", 3)
            due_date = (due_to_state - timedelta(days=sla_days)).isoformat()
            
            if step_type in ("TASK", "AUTO_ACTION"):
                # Create task record
                auto_complete = step.get("auto_complete", False)
                task_record = {
                    "id": f"TASK-{uuid4().hex[:8].upper()}",
                    "submission_id": submission_id,
                    "task_name": step.get("step_name", "Task"),
                    "status": TASK_STATUS_COMPLETED if auto_complete else TASK_STATUS_TODO,
                    "assignee": step.get("assignee_name", submission.get("assigned_analyst", "")),
                    "due_date": due_date,
                    "created_at": now_iso,
                    "completed_at": now_iso if auto_complete else None,
                    "description": step.get("task_description", ""),
                    "is_active": 1,
                    "step_order": step_order,
                    "step_type": step_type,
                }
                self.repository._insert(
                    tables.SUBMISSION_TASKS,
                    task_record,
                    user_token=actor.user_token,
                )
                self.repository.add_submission_activity(
                    submission_id,
                    "Task Created",
                    actor.actor_name,
                    f"Workflow auto-created task: {step.get('step_name')}",
                    user_token=actor.user_token,
                )
                
                # If auto-complete, add it to completed_steps for subsequent dependencies
                if auto_complete:
                    completed_steps.add(step_order)
                    instantiated_steps.add(step_order)
                    # Recursively progress workflow if this auto-completed step has dependents
                    self._progress_workflow(submission_id, step_order, actor)
                else:
                    instantiated_steps.add(step_order)
            
            elif step_type == "APPROVAL":
                # Create approval record
                approval_record = {
                    "id": f"APR-{uuid4().hex[:8].upper()}",
                    "submission_id": submission_id,
                    "step_order": step_order,
                    "step_name": step.get("step_name", "Approval"),
                    "approver_name": step.get("assignee_name", actor.actor_name),
                    "approver_role": step.get("assignee_role", actor.actor_role),
                    "status": APPROVAL_PENDING,
                    "approved_at": None,
                    "comments": "",
                    "is_active": 1,
                    "sla_days": sla_days,
                    "is_required": step.get("is_required", True),
                }
                self.repository._insert(
                    tables.SUBMISSION_APPROVALS,
                    approval_record,
                    user_token=actor.user_token,
                )
                self.repository.add_submission_activity(
                    submission_id,
                    "Approval Step Created",
                    actor.actor_name,
                    f"Workflow auto-created approval: {step.get('step_name')}",
                    user_token=actor.user_token,
                )
                instantiated_steps.add(step_order)

    def _build_task_records(
        self,
        *,
        submission_id: str,
        report_name: str,
        assigned_analyst: str,
        schedule: SubmissionSchedule,
        workflow_steps: list[dict[str, Any]],
    ) -> list[dict[str, Any]]:
        now_iso = utc_now_iso()
        task_records = []
        
        # Build tasks from workflow_steps configuration
        # Only create tasks with no dependencies (depends_on_step is null/empty)
        for step in workflow_steps:
            if step.get("step_type") in ("TASK", "AUTO_ACTION"):
                # Skip steps that depend on other steps - they'll be created dynamically
                if step.get("depends_on_step"):
                    continue
                
                # Calculate due date based on SLA days from submission start
                sla_days = step.get("sla_days", 3)
                due_date = (schedule.due_to_state - timedelta(days=sla_days)).isoformat()
                
                task_records.append({
                    "id": f"TASK-{uuid4().hex[:8].upper()}",
                    "submission_id": submission_id,
                    "task_name": step.get("step_name", "Task"),
                    "status": TASK_STATUS_TODO if not step.get("auto_complete") else TASK_STATUS_COMPLETED,
                    "assignee": step.get("assignee_name", assigned_analyst),
                    "due_date": due_date,
                    "created_at": now_iso,
                    "completed_at": now_iso if step.get("auto_complete") else None,
                    "description": step.get("task_description", ""),
                    "is_active": 1,
                    "step_order": step.get("step_order", 0),
                    "step_type": step.get("step_type"),
                })
        
        # Fallback: if no tasks configured via workflow_steps, use legacy default tasks
        if not task_records:
            task_records = [
                {
                    "id": f"TASK-{uuid4().hex[:8].upper()}",
                    "submission_id": submission_id,
                    "task_name": "Data Extraction and Validation",
                    "status": TASK_STATUS_TODO,
                    "assignee": assigned_analyst,
                    "due_date": schedule.internal_data_ready.isoformat(),
                    "created_at": now_iso,
                    "completed_at": None,
                    "description": f"Validate source data for {report_name}.",
                    "is_active": 1,
                },
                {
                    "id": f"TASK-{uuid4().hex[:8].upper()}",
                    "submission_id": submission_id,
                    "task_name": "Report Generation",
                    "status": TASK_STATUS_TODO,
                    "assignee": assigned_analyst,
                    "due_date": schedule.idd.isoformat(),
                    "created_at": now_iso,
                    "completed_at": None,
                    "description": "Generate the report package using the active layout and SQL definition.",
                    "is_active": 1,
                },
                {
                    "id": f"TASK-{uuid4().hex[:8].upper()}",
                    "submission_id": submission_id,
                    "task_name": "Final Submission Package Review",
                    "status": TASK_STATUS_TODO,
                    "assignee": assigned_analyst,
                    "due_date": schedule.due_to_plan.isoformat(),
                    "created_at": now_iso,
                    "completed_at": None,
                    "description": "Prepare the package for approval and final submission.",
                    "is_active": 1,
                },
            ]
        
        return task_records

    def _build_approval_records(
        self,
        *,
        submission_id: str,
        approval_path: list[dict[str, Any]],
        workflow_steps: list[dict[str, Any]],
        actor: ActorContext,
    ) -> list[dict[str, Any]]:
        records: list[dict[str, Any]] = []
        
        # Build approvals from workflow_steps configuration first
        # Only create approvals with no dependencies (depends_on_step is null/empty)
        for step in workflow_steps:
            if step.get("step_type") == "APPROVAL":
                # Skip steps that depend on other steps - they'll be created dynamically
                if step.get("depends_on_step"):
                    continue
                
                records.append(
                    {
                        "id": f"APR-{uuid4().hex[:8].upper()}",
                        "submission_id": submission_id,
                        "step_order": step.get("step_order", len(records) + 1),
                        "step_name": step.get("step_name", "Approval"),
                        "approver_name": step.get("assignee_name", actor.actor_name),
                        "approver_role": step.get("assignee_role", actor.actor_role),
                        "status": APPROVAL_PENDING,
                        "approved_at": None,
                        "comments": "",
                        "is_active": 1,
                        "sla_days": step.get("sla_days", 3),
                        "is_required": step.get("is_required", True),
                    }
                )
        
        # Fallback: use legacy approval_path if no workflow_steps configured
        if not records:
            for step in approval_path:
                records.append(
                    {
                        "id": f"APR-{uuid4().hex[:8].upper()}",
                        "submission_id": submission_id,
                        "step_order": step.get("step_order", len(records) + 1),
                        "step_name": step.get("step_name", "Approval"),
                        "approver_name": step.get("approver_name", actor.actor_name),
                        "approver_role": step.get("approver_role", actor.actor_role),
                        "status": APPROVAL_PENDING,
                        "approved_at": None,
                        "comments": "",
                        "is_active": 1,
                    }
                )
        
        return records

    def _build_artifact_records(
        self,
        *,
        submission_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
        report_name: str,
    ) -> list[dict[str, Any]]:
        if not payload.get("artifact_url"):
            return []
        artifact_url = validate_artifact_url(str(payload["artifact_url"]))
        return [
            {
                "id": f"ART-{uuid4().hex[:8].upper()}",
                "submission_id": submission_id,
                "artifact_name": payload.get("artifact_name") or f"{report_name} package",
                "artifact_url": artifact_url,
                "artifact_type": "REPORT_PACKAGE",
                "version": "v1.0",
                "uploaded_by": actor.actor_name,
                "uploaded_at": utc_now_iso(),
                "file_size": "",
                "status": "Active",
                "is_active": 1,
            }
        ]

    def _build_comment_records(
        self,
        *,
        submission_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> list[dict[str, Any]]:
        content = str(payload.get("comments") or "").strip()
        if not content:
            return []
        return [
            {
                "id": f"SCMT-{uuid4().hex[:8].upper()}",
                "submission_id": submission_id,
                "author": actor.actor_name,
                "author_role": actor.actor_role,
                "content": content,
                "created_at": utc_now_iso(),
                "is_active": 1,
            }
        ]

    @staticmethod
    def _workflow_state_for_step(step_order: int) -> str:
        index = max(0, min(step_order - 1, len(WORKFLOW_SEQUENCE) - 1))
        return WORKFLOW_SEQUENCE[index]

    @staticmethod
    def _risk_level(due_to_state: date, today: date) -> str:
        days_until_due = (due_to_state - today).days
        if days_until_due < 0:
            return SLA_STATUS_OVERDUE
        if days_until_due <= 3:
            return SLA_STATUS_AT_RISK
        return SLA_STATUS_NORMAL

    @staticmethod
    def _submission_status_label(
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

    def _visible_submission_packages(
        self,
        packages: list[dict[str, Any]],
        actor: ActorContext,
    ) -> list[dict[str, Any]]:
        return [
            package
            for package in packages
            if self.authorization_service.can_access_submission(
                actor,
                package["submission"],
                approval_steps=package.get("approval_steps"),
            )
        ]

    def _require_visible_submission_record(
        self,
        submission_id: str,
        actor: ActorContext,
    ) -> dict[str, Any]:
        detail = self.repository.get_submission_detail(
            submission_id,
            user_token=actor.user_token,
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Submission not found")
        enriched = self._enrich_submission_detail(detail, user_token=actor.user_token)
        self.authorization_service.ensure_submission_visible(
            actor,
            enriched["submission"],
            approval_steps=enriched.get("approval_steps"),
        )
        return enriched["submission"]

    @staticmethod
    def _submission_action_title(action: str) -> str:
        titles = {
            SUBMISSION_ACTION_EXTENSION_REQUESTED: "Extension Requested",
            SUBMISSION_ACTION_EXTENSION_APPROVED: "Extension Approved",
            SUBMISSION_ACTION_SUBMITTED_TO_STATE: "Submitted to State",
            SUBMISSION_ACTION_RETURNED_BY_STATE: "Returned by State",
            SUBMISSION_ACTION_ACCEPTED_BY_STATE: "Accepted by State",
            SUBMISSION_ACTION_RESUBMISSION_CREATED: "Resubmission Created",
            SUBMISSION_ACTION_SANCTION_RECORDED: "Sanction Recorded",
            SUBMISSION_ACTION_CLOSE: "Submission Closed",
        }
        return titles.get(action, action.replace("_", " ").title())

    @staticmethod
    def _lifecycle_flag_reason(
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

    def _days_until(self, value: date) -> int:
        return (value - self._today()).days

    @staticmethod
    def _today() -> date:
        return datetime.now(timezone.utc).date()

    @staticmethod
    def _highest_sla_status(statuses: list[str]) -> str:
        if SLA_STATUS_OVERDUE in statuses:
            return SLA_STATUS_OVERDUE
        if SLA_STATUS_AT_RISK in statuses:
            return SLA_STATUS_AT_RISK
        if SLA_STATUS_REJECTED in statuses:
            return SLA_STATUS_REJECTED
        if statuses:
            return statuses[0]
        return SLA_STATUS_NORMAL

    def _sla_status_for_due_date(self, due_date: date | None, today: date) -> str:
        if due_date is None:
            return SLA_STATUS_NORMAL
        return self._risk_level(due_date, today)

    @staticmethod
    def _parse_date(value: str) -> date:
        if "T" in value:
            return datetime.fromisoformat(value.replace("Z", "+00:00")).date()
        return date.fromisoformat(value)

    def _parse_optional_date(self, value: Any) -> date | None:
        if value in (None, ""):
            return None
        return self._parse_date(str(value))

    @staticmethod
    def _subtract_business_days(
        start_date: date,
        days: int,
        holiday_dates: set[date],
    ) -> date:
        current = start_date
        remaining = max(days, 0)
        while remaining > 0:
            current -= timedelta(days=1)
            if current.weekday() >= 5 or current in holiday_dates:
                continue
            remaining -= 1
        return current
