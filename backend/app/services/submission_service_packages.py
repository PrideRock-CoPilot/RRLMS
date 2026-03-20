# Breadcrumbs: backend > app > services > submission service packages
# Purpose: Own submission package assembly, enrichment, and visibility helpers for the service layer.
# Public contract: Exports shared submission service helpers used by the submission service facade and workflow helpers.
from __future__ import annotations

from datetime import date
from typing import Any

from fastapi import HTTPException

from ..domain.constants import (
    SUBMISSION_ACTION_ACCEPTED_BY_STATE,
    SUBMISSION_ACTION_CLOSE,
    SUBMISSION_ACTION_EXTENSION_APPROVED,
    SUBMISSION_ACTION_EXTENSION_REQUESTED,
    SUBMISSION_ACTION_RESUBMISSION_CREATED,
    SUBMISSION_ACTION_RETURNED_BY_STATE,
    SUBMISSION_ACTION_SANCTION_RECORDED,
    SUBMISSION_ACTION_SUBMITTED_TO_STATE,
)
from ..lib.auth import ActorContext
from .submission_enrichment import build_alert_counts_by_submission, build_pending_approval_items, enrich_submission_parts
from .submission_timeline import parse_date


# Section: submission package helpers

def build_submission_packages(service, submissions: list[dict[str, Any]], *, user_token: str | None = None) -> list[dict[str, Any]]:
    if not submissions:
        return []
    submission_ids = {submission["id"] for submission in submissions}
    tasks_by_submission = _group_by_submission(
        service.repository.list_active_submission_tasks(user_token=user_token),
        submission_ids,
    )
    approvals_by_submission = _group_by_submission(
        service.repository.list_active_submission_approvals(user_token=user_token),
        submission_ids,
    )
    actions_by_submission = _group_by_submission(
        service.repository.list_active_submission_actions(user_token=user_token),
        submission_ids,
    )
    alert_counts = build_alert_counts_by_submission(
        submission_ids=submission_ids,
        tasks_by_submission=tasks_by_submission,
        approvals_by_submission=approvals_by_submission,
        notification_events=service.repository.list_notification_events(user_token=user_token),
    )
    report_editor_cache: dict[str, dict[str, Any] | None] = {}
    holiday_cache: dict[str, set[date]] = {}
    packages: list[dict[str, Any]] = []
    for submission in submissions:
        report_editor = report_editor_for_submission(
            service,
            submission.get("report_id"),
            report_editor_cache,
            user_token=user_token,
        )
        enriched_submission, enriched_tasks, enriched_approvals = enrich_submission_parts(
            submission=submission,
            tasks=tasks_by_submission.get(submission["id"], []),
            approvals=approvals_by_submission.get(submission["id"], []),
            actions=actions_by_submission.get(submission["id"], []),
            alert_count=alert_counts.get(submission["id"], 0),
            workflow_timeline=(report_editor or {}).get("workflow_timeline") or {},
            holiday_dates=holiday_dates_for_state(
                service,
                submission.get("state"),
                holiday_cache,
                user_token=user_token,
            ),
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


def enrich_submission_detail(service, detail: dict[str, Any], *, user_token: str | None = None) -> dict[str, Any]:
    submission = detail.get("submission")
    if not submission:
        return detail
    tasks = detail.get("tasks", [])
    approvals = detail.get("approval_steps", [])
    actions = detail.get("actions", [])
    alert_counts = build_alert_counts_by_submission(
        submission_ids={submission["id"]},
        tasks_by_submission={submission["id"]: tasks},
        approvals_by_submission={submission["id"]: approvals},
        notification_events=service.repository.list_notification_events(user_token=user_token),
    )
    report_editor_cache: dict[str, dict[str, Any] | None] = {}
    holiday_cache: dict[str, set[date]] = {}
    report_editor = report_editor_for_submission(
        service,
        submission.get("report_id"),
        report_editor_cache,
        user_token=user_token,
    )
    enriched_submission, enriched_tasks, enriched_approvals = enrich_submission_parts(
        submission=submission,
        tasks=tasks,
        approvals=approvals,
        actions=actions,
        alert_count=alert_counts.get(submission["id"], 0),
        workflow_timeline=(report_editor or {}).get("workflow_timeline") or {},
        holiday_dates=holiday_dates_for_state(
            service,
            submission.get("state"),
            holiday_cache,
            user_token=user_token,
        ),
    )
    return {**detail, "submission": enriched_submission, "tasks": enriched_tasks, "approval_steps": enriched_approvals, "actions": actions}


def pending_approval_items_from_packages(service, packages: list[dict[str, Any]], actor: ActorContext) -> list[dict[str, Any]]:
    return build_pending_approval_items(
        packages=packages,
        can_access_submission_approval=lambda submission, approval: (
            service.authorization_service.can_access_submission_approval(actor, submission, approval)
        ),
    )


def report_editor_for_submission(
    service,
    report_id: str | None,
    report_editor_cache: dict[str, dict[str, Any] | None],
    *,
    user_token: str | None = None,
) -> dict[str, Any] | None:
    if not report_id:
        return None
    if report_id not in report_editor_cache:
        report_editor_cache[report_id] = service.repository.get_report_editor(report_id, user_token=user_token)
    return report_editor_cache[report_id]


def holiday_dates_for_state(
    service,
    state: str | None,
    holiday_cache: dict[str, set[date]],
    *,
    user_token: str | None = None,
) -> set[date]:
    normalized_state = (state or "").strip().lower()
    if normalized_state not in holiday_cache:
        holiday_cache[normalized_state] = {
            parse_date(row["holiday_date"])
            for row in service.repository.list_holiday_rows(state, user_token=user_token)
        }
    return holiday_cache[normalized_state]


def visible_submission_packages(service, packages: list[dict[str, Any]], actor: ActorContext) -> list[dict[str, Any]]:
    return [
        package
        for package in packages
        if service.authorization_service.can_access_submission(
            actor,
            package["submission"],
            approval_steps=package.get("approval_steps"),
        )
    ]


def require_visible_submission_record(service, submission_id: str, actor: ActorContext) -> dict[str, Any]:
    detail = service.repository.get_submission_detail(submission_id, user_token=actor.user_token)
    if not detail:
        raise HTTPException(status_code=404, detail="Submission not found")
    enriched = enrich_submission_detail(service, detail, user_token=actor.user_token)
    service.authorization_service.ensure_submission_visible(
        actor,
        enriched["submission"],
        approval_steps=enriched.get("approval_steps"),
    )
    return enriched["submission"]


def submission_action_title(action: str) -> str:
    return {
        SUBMISSION_ACTION_EXTENSION_REQUESTED: "Extension Requested",
        SUBMISSION_ACTION_EXTENSION_APPROVED: "Extension Approved",
        SUBMISSION_ACTION_SUBMITTED_TO_STATE: "Submitted to State",
        SUBMISSION_ACTION_RETURNED_BY_STATE: "Returned by State",
        SUBMISSION_ACTION_ACCEPTED_BY_STATE: "Accepted by State",
        SUBMISSION_ACTION_RESUBMISSION_CREATED: "Resubmission Created",
        SUBMISSION_ACTION_SANCTION_RECORDED: "Sanction Recorded",
        SUBMISSION_ACTION_CLOSE: "Submission Closed",
    }.get(action, action.replace("_", " ").title())


def _group_by_submission(rows: list[dict[str, Any]], submission_ids: set[str]) -> dict[str, list[dict[str, Any]]]:
    grouped: dict[str, list[dict[str, Any]]] = {}
    for row in rows:
        if row["submission_id"] in submission_ids:
            grouped.setdefault(row["submission_id"], []).append(row)
    return grouped


__all__ = [
    "build_submission_packages",
    "enrich_submission_detail",
    "holiday_dates_for_state",
    "pending_approval_items_from_packages",
    "report_editor_for_submission",
    "require_visible_submission_record",
    "submission_action_title",
    "visible_submission_packages",
]
