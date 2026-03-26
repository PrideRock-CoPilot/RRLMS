# Breadcrumbs: backend > app > services > submission service reads
# Purpose: Own submission read-side and lightweight mutation entry helpers for the service layer.
# Public contract: Exports submission read helpers used by the submission service facade.
from __future__ import annotations

from typing import Any

from ..domain.constants import SLA_STATUS_COMPLETED, SLA_STATUS_OVERDUE, SLA_STATUS_REJECTED, TASK_STATUS_COMPLETED
from ..lib.auth import ActorContext
from ..lib.url_validation import validate_artifact_url
from .submission_enrichment import TERMINAL_TASK_STATUSES
from .submission_detail_permissions import decorate_submission_detail_permissions
from .submission_service_packages import (
    build_submission_packages,
    enrich_submission_detail,
    pending_approval_items_from_packages,
    require_visible_submission_record,
    visible_submission_packages,
)
from .submission_timeline import days_until, parse_date
from .submission_workflow import progress_workflow


# Section: submission reads and direct updates

def list_submissions(service, filters: dict[str, Any] | None = None, actor: ActorContext | None = None) -> list[dict[str, Any]]:
    if actor is None:
        raise ValueError("Actor context is required for submission listing")
    packages = build_submission_packages(
        service,
        service.repository.list_submissions(filters, user_token=actor.user_token),
        user_token=actor.user_token,
    )
    return [package["submission"] for package in visible_submission_packages(service, packages, actor)]


def get_submission_detail(service, submission_id: str, actor: ActorContext) -> dict[str, Any] | None:
    detail = service.repository.get_submission_detail(submission_id, user_token=actor.user_token)
    if not detail:
        return None
    enriched = enrich_submission_detail(service, detail, user_token=actor.user_token)
    service.authorization_service.ensure_submission_visible(
        actor,
        enriched["submission"],
        approval_assignments=enriched.get("approval_assignments"),
    )
    return decorate_submission_detail_permissions(service, enriched, actor)


def get_dashboard(service, actor: ActorContext) -> dict[str, Any]:
    service.authorization_service.ensure_access_granted(actor)
    packages = visible_submission_packages(
        service,
        build_submission_packages(
            service,
            service.repository.list_submissions(user_token=actor.user_token),
            user_token=actor.user_token,
        ),
        actor,
    )
    pending_approvals = pending_approval_items_from_packages(service, packages, actor)
    open_submissions = [
        package["submission"]
        for package in packages
        if package["submission"]["submission_sla_status"] not in {SLA_STATUS_COMPLETED, SLA_STATUS_REJECTED}
    ]
    workload, backlog = _dashboard_counts(packages)
    return {
        "auth": {
            "actor_name": actor.actor_name,
            "actor_role": actor.actor_role,
            "actor_email": actor.actor_email,
            "auth_mode": actor.auth_mode,
        },
        "metrics": {
            "my_pending_approvals": len(pending_approvals),
            "overdue_approvals": len([package for package in packages if package["submission"]["approval_sla_status"] == SLA_STATUS_OVERDUE]),
            "overdue_tasks": len([task for package in packages for task in package["tasks"] if task["status"] not in TERMINAL_TASK_STATUSES and task["sla_status"] == SLA_STATUS_OVERDUE]),
            "overdue_submissions": len([submission for submission in open_submissions if submission["submission_sla_status"] == SLA_STATUS_OVERDUE]),
            "upcoming_deadlines": len([submission for submission in open_submissions if submission.get("next_due_at") and 0 <= days_until(parse_date(submission["next_due_at"])) <= 7]),
        },
        "workload_by_state": [{"state": key, "count": value} for key, value in sorted(workload.items())],
        "task_backlog_by_state": [{"state": key, "open_tasks": value} for key, value in sorted(backlog.items())],
        "pending_approvals": pending_approvals[:6],
        "upcoming_deadlines": _upcoming_deadlines(open_submissions),
    }


def list_pending_approvals(service, actor: ActorContext) -> list[dict[str, Any]]:
    packages = build_submission_packages(
        service,
        service.repository.list_submissions(user_token=actor.user_token),
        user_token=actor.user_token,
    )
    return pending_approval_items_from_packages(service, visible_submission_packages(service, packages, actor), actor)


def add_submission_task(service, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
    require_visible_submission_record(service, submission_id, actor)
    detail = service.repository.add_submission_task(submission_id, payload, actor)
    if not detail:
        return None
    return decorate_submission_detail_permissions(
        service,
        enrich_submission_detail(service, detail, user_token=actor.user_token),
        actor,
    )


def update_submission_task(
    service,
    submission_id: str,
    task_id: str,
    payload: dict[str, Any],
    actor: ActorContext,
) -> dict[str, Any] | None:
    require_visible_submission_record(service, submission_id, actor)
    task = next(
        (item for item in service.repository.list_submission_tasks(submission_id, user_token=actor.user_token) if item["id"] == task_id),
        None,
    )
    updated_task = service.repository.update_submission_task(submission_id, task_id, payload, actor)
    if not updated_task:
        return None
    if task and payload.get("status") == TASK_STATUS_COMPLETED and task.get("step_order") is not None:
        progress_workflow(service=service, submission_id=submission_id, completed_step_order=task["step_order"], actor=actor)
    return get_submission_detail(service, submission_id, actor)


def add_submission_artifact(service, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
    require_visible_submission_record(service, submission_id, actor)
    validate_artifact_url(str(payload.get("artifact_url") or ""))
    detail = service.repository.add_submission_artifact(submission_id, payload, actor)
    if not detail:
        return None
    return decorate_submission_detail_permissions(
        service,
        enrich_submission_detail(service, detail, user_token=actor.user_token),
        actor,
    )


def archive_submission_artifact(service, submission_id: str, artifact_id: str, actor: ActorContext) -> dict[str, Any] | None:
    require_visible_submission_record(service, submission_id, actor)
    detail = service.repository.archive_submission_artifact(submission_id, artifact_id, actor)
    if not detail:
        return None
    return decorate_submission_detail_permissions(
        service,
        enrich_submission_detail(service, detail, user_token=actor.user_token),
        actor,
    )


def add_submission_comment(service, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
    require_visible_submission_record(service, submission_id, actor)
    detail = service.repository.add_submission_comment(submission_id, payload, actor)
    if not detail:
        return None
    return decorate_submission_detail_permissions(
        service,
        enrich_submission_detail(service, detail, user_token=actor.user_token),
        actor,
    )


def _dashboard_counts(packages: list[dict[str, Any]]) -> tuple[dict[str, int], dict[str, int]]:
    workload: dict[str, int] = {}
    backlog: dict[str, int] = {}
    for package in packages:
        submission = package["submission"]
        if submission["submission_sla_status"] not in {SLA_STATUS_COMPLETED, SLA_STATUS_REJECTED}:
            workload[submission["state"]] = workload.get(submission["state"], 0) + 1
        for task in package["tasks"]:
            if task["status"] not in TERMINAL_TASK_STATUSES:
                backlog[submission["state"]] = backlog.get(submission["state"], 0) + 1
    return workload, backlog


def _upcoming_deadlines(open_submissions: list[dict[str, Any]]) -> list[dict[str, Any]]:
    return sorted(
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


__all__ = [
    "add_submission_artifact",
    "add_submission_comment",
    "add_submission_task",
    "archive_submission_artifact",
    "get_dashboard",
    "get_submission_detail",
    "list_pending_approvals",
    "list_submissions",
    "update_submission_task",
]
