"""
Breadcrumbs: backend > app > ops > runtime perf seed
Purpose: Build a Databricks-backed performance dataset large enough to exercise live dashboard, submissions, approvals, and analytics paths.
Public contract: Exports bootstrap_perf_runtime for explicit perf-environment preparation; it must never run implicitly at app startup.
"""
from __future__ import annotations

from calendar import monthrange
from dataclasses import dataclass
from datetime import date, timedelta
from typing import Any

from ..domain.constants import (
    WORKFLOW_ANALYST_PRODUCTION,
    WORKFLOW_BUSINESS_OWNER_REVIEW,
    WORKFLOW_READY_TO_SUBMIT,
    WORKFLOW_REGULATORY_REVIEW,
    WORKFLOW_SUBMITTED_TO_STATE,
)
from ..lib.auth import ActorContext
from ..services.approval_runtime_backfill import backfill_report_definitions
from ..services.approval_runtime_service import ApprovalRuntimeService
from ..services.dev_seed_access_payloads import build_access_seed_payload
from ..services.dev_seed_reporting_payloads import build_reporting_seed_payload
from ..sql import table_names as tables
from .runtime_seed import apply_seed_payload


_OPEN_WORKFLOW_STATES = {
    WORKFLOW_ANALYST_PRODUCTION,
    WORKFLOW_REGULATORY_REVIEW,
    WORKFLOW_BUSINESS_OWNER_REVIEW,
    WORKFLOW_READY_TO_SUBMIT,
}


@dataclass(frozen=True)
class PerfSeedOptions:
    submission_count: int = 100_000
    tasks_per_submission: int = 3
    comments_per_submission: int = 1
    activity_events_per_submission: int = 2
    artifact_every: int = 3
    action_every: int = 4


class _PerfNotificationService:
    def queue_events(self, **kwargs) -> list[dict[str, Any]]:
        return []


class _PerfBackfillService:
    def __init__(self, repository) -> None:
        self.repository = repository
        self.approval_runtime = ApprovalRuntimeService(
            repository,
            None,
            _PerfNotificationService(),
            None,
        )


# Section: perf bootstrap entrypoint

def bootstrap_perf_runtime(repository, options: PerfSeedOptions | None = None) -> dict[str, int]:
    options = options or PerfSeedOptions()
    _validate_perf_runtime(repository)
    repository.bootstrap()
    apply_seed_payload(repository, _perf_base_payload(repository.settings))
    _ensure_perf_role_assignments(repository)

    actor = _perf_actor(repository.settings)
    service = _PerfBackfillService(repository)
    backfill_report_definitions(service, actor, apply=True)
    service.approval_runtime.ensure_default_policy(actor)

    reports = repository.list_reports(user_token=actor.user_token)
    if not reports:
        raise RuntimeError("Performance bootstrap requires at least one active report definition.")
    report_editors = {
        report["id"]: repository.get_report_editor(report["id"], user_token=actor.user_token)
        for report in reports
    }

    today = date.today()
    for index in range(1, options.submission_count + 1):
        report = reports[(index - 1) % len(reports)]
        submission = _build_submission_record(report, index=index, today=today)
        repository._insert(tables.SUBMISSION_INSTANCES, submission, user_token=actor.user_token)

        for task in _build_task_records(
            submission_id=submission["id"],
            assignee=str(submission["assigned_analyst"]),
            due_to_plan=str(submission["due_to_plan"]),
            count=options.tasks_per_submission,
            index=index,
        ):
            repository._insert(tables.SUBMISSION_TASKS, task, user_token=actor.user_token)

        for comment in _build_comment_records(
            submission_id=submission["id"],
            count=options.comments_per_submission,
            index=index,
        ):
            repository._insert(tables.SUBMISSION_COMMENTS, comment, user_token=actor.user_token)

        for activity in _build_activity_records(
            submission_id=submission["id"],
            count=options.activity_events_per_submission,
            index=index,
        ):
            repository._insert(tables.SUBMISSION_ACTIVITY, activity, user_token=actor.user_token)

        if index % max(1, options.artifact_every) == 0:
            repository._insert(
                tables.SUBMISSION_ARTIFACTS,
                _build_artifact_record(submission_id=submission["id"], index=index),
                user_token=actor.user_token,
            )

        if index % max(1, options.action_every) == 0 and submission["workflow_state"] == WORKFLOW_SUBMITTED_TO_STATE:
            repository._insert(
                tables.SUBMISSION_ACTIONS,
                _build_submission_action_record(submission_id=submission["id"], index=index),
                user_token=actor.user_token,
            )

        if str(submission["workflow_state"]) in _OPEN_WORKFLOW_STATES:
            editor = report_editors.get(str(report["id"]))
            if editor:
                service.approval_runtime.instantiate_initial_groups(submission, editor, actor)

    return _summary_counts(repository)


# Section: dataset builders

def _perf_base_payload(settings) -> dict[str, list[dict[str, object]]]:
    return {
        **build_access_seed_payload(settings),
        **build_reporting_seed_payload(),
        "submission_instances": [],
        "submission_tasks": [],
        "submission_artifacts": [],
        "submission_approvals": [],
        "submission_comments": [],
        "submission_activity": [],
        "export_jobs": [],
    }


def _ensure_perf_role_assignments(repository) -> None:
    base_records = (
        ("assignment-perf-admin", "admin-1@rrlms.local", "ADMIN"),
        ("assignment-perf-manager-1", "sarah.johnson@rrlms.local", "MANAGER"),
        ("assignment-perf-analyst-1", "mike.chen@rrlms.local", "ANALYST"),
        ("assignment-perf-analyst-2", "emily.davis@rrlms.local", "ANALYST"),
        ("assignment-perf-reviewer-1", "john.smith@rrlms.local", "ANALYST"),
    )
    for record_id, principal_identifier, role_name in base_records:
        repository._upsert(
            tables.ROLE_ASSIGNMENTS,
            {
                "id": record_id,
                "assignment_type": "USER",
                "principal_identifier": principal_identifier,
                "role_name": role_name,
                "effective_from": "2026-01-01T00:00:00Z",
                "effective_until": None,
                "reason": "Performance environment seed access",
                "is_active": 1,
                "created_at": "2026-01-01T00:00:00Z",
                "updated_at": "2026-01-01T00:00:00Z",
                "created_by": "system@rrlms.local",
                "updated_by": "system@rrlms.local",
            },
        )


def _build_submission_record(report: dict[str, Any], *, index: int, today: date) -> dict[str, Any]:
    month_number = ((index - 1) % 12) + 1
    year = 2024 + ((index - 1) // 12_000)
    period_start = date(year, month_number, 1)
    period_end = date(year, month_number, monthrange(year, month_number)[1])
    due_to_state = period_end + timedelta(days=15)
    workflow_state, status, submitted_date = _workflow_shape(index, due_to_state, today)
    created_at = _iso_datetime(period_start, 9)
    updated_at = _iso_datetime(period_end, 17)
    return {
        "id": f"SUB-{year}-{index:06d}",
        "submission_id": f"SUB-{year}-{index:06d}",
        "report_id": report["id"],
        "report_name": report["report_name"],
        "payor": report["payor"],
        "state": report["state"],
        "lob": report["lob"],
        "regulatory_body": report["regulatory_body"],
        "frequency": report["frequency"],
        "period_start": period_start.isoformat(),
        "period_end": period_end.isoformat(),
        "workflow_state": workflow_state,
        "internal_data_ready": (period_end + timedelta(days=5)).isoformat(),
        "idd": (period_end + timedelta(days=10)).isoformat(),
        "due_to_plan": (period_end + timedelta(days=12)).isoformat(),
        "due_to_state": due_to_state.isoformat(),
        "submitted_date": submitted_date,
        "assigned_analyst": "Mike Chen" if index % 2 else "Emily Davis",
        "risk_level": "OVERDUE" if due_to_state < today and submitted_date is None else "NORMAL",
        "days_until_due": (due_to_state - today).days,
        "report_format": "CSV" if index % 3 else "Excel",
        "layout_version": "perf-v1",
        "status": status,
        "created_at": created_at,
        "created_by": "Performance Seeder",
        "updated_at": updated_at,
        "is_active": 1,
    }


def _workflow_shape(index: int, due_to_state: date, today: date) -> tuple[str, str, str | None]:
    pattern = index % 10
    if pattern <= 4:
        return WORKFLOW_ANALYST_PRODUCTION, "Open", None
    if pattern <= 6:
        return WORKFLOW_REGULATORY_REVIEW, "Open", None
    if pattern == 7:
        return WORKFLOW_BUSINESS_OWNER_REVIEW, "Open", None
    if pattern == 8:
        return WORKFLOW_READY_TO_SUBMIT, "Open", None
    submitted_on = min(due_to_state, today).isoformat()
    return WORKFLOW_SUBMITTED_TO_STATE, "Completed", submitted_on


def _build_task_records(
    *,
    submission_id: str,
    assignee: str,
    due_to_plan: str,
    count: int,
    index: int,
) -> list[dict[str, Any]]:
    records: list[dict[str, Any]] = []
    for offset in range(count):
        records.append(
            {
                "id": f"TASK-{index:06d}-{offset + 1}",
                "submission_id": submission_id,
                "task_name": f"Performance Task {offset + 1}",
                "status": "COMPLETED" if offset == 0 else "TODO",
                "assignee": assignee,
                "due_date": due_to_plan,
                "created_at": _iso_timestamp(index, offset),
                "completed_at": _iso_timestamp(index, offset + 1) if offset == 0 else None,
                "description": "Synthetic perf task used for dashboard and detail load paths.",
                "is_active": 1,
            }
        )
    return records


def _build_comment_records(*, submission_id: str, count: int, index: int) -> list[dict[str, Any]]:
    return [
        {
            "id": f"SCMT-{index:06d}-{offset + 1}",
            "submission_id": submission_id,
            "author": "Performance Seeder",
            "author_role": "ADMIN",
            "content": f"Perf comment {offset + 1} for {submission_id}.",
            "created_at": _iso_timestamp(index, offset + 2),
            "is_active": 1,
        }
        for offset in range(count)
    ]


def _build_activity_records(*, submission_id: str, count: int, index: int) -> list[dict[str, Any]]:
    return [
        {
            "id": f"ACT-{index:06d}-{offset + 1}",
            "submission_id": submission_id,
            "action": "Performance Activity",
            "actor": "Performance Seeder",
            "timestamp": _iso_timestamp(index, offset + 4),
            "details": f"Perf activity {offset + 1} for {submission_id}.",
            "is_active": 1,
        }
        for offset in range(count)
    ]


def _build_artifact_record(*, submission_id: str, index: int) -> dict[str, Any]:
    return {
        "id": f"ART-{index:06d}",
        "submission_id": submission_id,
        "artifact_name": f"{submission_id}-package.csv",
        "artifact_url": f"https://perf.example.invalid/{submission_id}/package.csv",
        "artifact_type": "REPORT_PACKAGE",
        "version": "v1.0",
        "uploaded_by": "Performance Seeder",
        "uploaded_at": _iso_timestamp(index, 8),
        "file_size": "1.0 MB",
        "status": "Active",
        "is_active": 1,
    }


def _build_submission_action_record(*, submission_id: str, index: int) -> dict[str, Any]:
    return {
        "id": f"SACT-{index:06d}",
        "submission_id": submission_id,
        "action_type": "SUBMITTED_TO_STATE",
        "reason": "Synthetic perf submission action",
        "effective_date": date.today().isoformat(),
        "comments": "Perf export and analytics action seed.",
        "metadata_json": {"source": "perf-seed"},
        "created_at": _iso_timestamp(index, 10),
        "created_by": "Performance Seeder",
        "is_active": 1,
    }


# Section: runtime helpers

def _perf_actor(settings) -> ActorContext:
    actor_email = settings.system_actor_email.strip().lower()
    return ActorContext(
        actor_id=actor_email,
        actor_name=settings.system_actor_name,
        actor_email=actor_email,
        actor_role=settings.system_actor_role,
        user_token=None,
        auth_mode="app",
        access_granted=True,
    )


def _validate_perf_runtime(repository) -> None:
    if repository.settings.data_backend != "databricks":
        raise RuntimeError("Performance bootstrap must run against the Databricks backend, not SQLite.")
    if repository.settings.notification_sink != "disabled":
        raise RuntimeError(
            "Performance bootstrap requires RRLMS_NOTIFICATION_SINK=disabled to avoid synthetic delivery spam."
        )


def _summary_counts(repository) -> dict[str, int]:
    counts: dict[str, int] = {}
    for label, table_name in (
        ("submissions", tables.SUBMISSION_INSTANCES),
        ("tasks", tables.SUBMISSION_TASKS),
        ("artifacts", tables.SUBMISSION_ARTIFACTS),
        ("comments", tables.SUBMISSION_COMMENTS),
        ("activity", tables.SUBMISSION_ACTIVITY),
        ("submission_actions", tables.SUBMISSION_ACTIONS),
        ("approval_groups", tables.SUBMISSION_APPROVAL_GROUPS),
        ("approval_assignments", tables.SUBMISSION_APPROVAL_ASSIGNMENTS),
        ("approval_actions", tables.SUBMISSION_APPROVAL_ACTIONS),
    ):
        row = repository._fetch_one_sql(
            "shared/select_count.sql",
            table=repository.qualify(table_name),
        )
        counts[label] = 0 if row is None else int(row["total"])
    return counts


def _iso_datetime(value: date, hour: int) -> str:
    return f"{value.isoformat()}T{hour:02d}:00:00Z"


def _iso_timestamp(index: int, hour: int) -> str:
    month_number = ((index - 1) % 12) + 1
    year = 2024 + ((index - 1) // 12_000)
    day = ((index - 1) % 27) + 1
    return f"{year:04d}-{month_number:02d}-{day:02d}T{hour:02d}:00:00Z"


__all__ = ["PerfSeedOptions", "bootstrap_perf_runtime"]
