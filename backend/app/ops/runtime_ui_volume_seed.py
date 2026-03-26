"""
Breadcrumbs: backend > app > ops > runtime ui volume seed
Purpose: Apply an explicit operator-only high-volume dataset so every major list and detail list can be reviewed at 100-row scale.
Public contract: Exports seed_ui_volume_runtime for scripts that prepare Databricks or local test environments without mixing seed behavior into app startup.
"""
from __future__ import annotations

from dataclasses import dataclass

from ..domain.constants import (
    APPROVAL_ACTION_APPROVE,
    APPROVAL_ACTION_ASSIGNMENT_ACTIVATED,
    APPROVAL_ACTION_ASSIGNMENT_CREATED,
    APPROVAL_ACTION_DENY,
    WORKFLOW_ANALYST_PRODUCTION,
    WORKFLOW_BUSINESS_OWNER_REVIEW,
    WORKFLOW_READY_TO_SUBMIT,
    WORKFLOW_REGULATORY_REVIEW,
)
from ..lib.auth import ActorContext
from ..services.approval_runtime_backfill import backfill_report_definitions
from ..services.approval_runtime_service import ApprovalRuntimeService
from ..services.dev_seed import build_seed_payload
from ..services.dev_seed_ui_volume_payloads import (
    UI_VOLUME_DEEP_ADHOC_REQUEST_ID,
    UI_VOLUME_DEEP_REPORT_CHANGE_REQUEST_ID,
    UI_VOLUME_DEEP_REPORT_ID,
    UI_VOLUME_DEEP_SUBMISSION_ID,
    UiVolumeSeedOptions,
    build_ui_volume_seed_payload,
)
from ..sql import table_names as tables
from .runtime_seed import (
    apply_seed_payload,
    build_local_dev_backfill_actor,
    ensure_local_dev_access_records,
)


_OPEN_WORKFLOW_STATES = {
    WORKFLOW_ANALYST_PRODUCTION,
    WORKFLOW_REGULATORY_REVIEW,
    WORKFLOW_BUSINESS_OWNER_REVIEW,
    WORKFLOW_READY_TO_SUBMIT,
}


@dataclass(frozen=True)
class UiVolumeSeedSummary:
    counts: dict[str, int]
    deep_report_id: str
    deep_submission_id: str
    deep_adhoc_request_id: str
    deep_report_change_request_id: str


class UiVolumeNotificationService:
    def queue_events(self, **kwargs):
        return []


class UiVolumeApprovalRuntimeFacade:
    def __init__(self, repository) -> None:
        self.repository = repository
        self.approval_runtime = ApprovalRuntimeService(
            repository,
            None,
            UiVolumeNotificationService(),
            None,
        )


def seed_ui_volume_runtime(
    repository,
    options: UiVolumeSeedOptions | None = None,
) -> UiVolumeSeedSummary:
    resolved = options or UiVolumeSeedOptions()

    apply_seed_payload(repository, build_seed_payload(repository.settings))
    ensure_local_dev_access_records(repository)
    apply_seed_payload(
        repository,
        build_ui_volume_seed_payload(repository.settings, resolved),
    )

    actor = build_local_dev_backfill_actor(repository)
    backfill_service = UiVolumeApprovalRuntimeFacade(repository)
    backfill_report_definitions(backfill_service, actor, apply=True)
    backfill_service.approval_runtime.ensure_default_policy(actor)
    instantiate_submission_runtime(backfill_service, actor)
    seed_deep_approval_actions(repository, actor, resolved.detail_count)

    return UiVolumeSeedSummary(
        counts=_summary_counts(repository),
        deep_report_id=UI_VOLUME_DEEP_REPORT_ID,
        deep_submission_id=UI_VOLUME_DEEP_SUBMISSION_ID,
        deep_adhoc_request_id=UI_VOLUME_DEEP_ADHOC_REQUEST_ID,
        deep_report_change_request_id=UI_VOLUME_DEEP_REPORT_CHANGE_REQUEST_ID,
    )


def instantiate_submission_runtime(service: UiVolumeApprovalRuntimeFacade, actor: ActorContext) -> None:
    reports = {
        report["id"]: service.repository.get_report_editor(
            report["id"],
            user_token=actor.user_token,
        )
        for report in service.repository.list_reports(user_token=actor.user_token)
    }
    for submission in service.repository.list_submissions(user_token=actor.user_token):
        if str(submission.get("workflow_state") or "") not in _OPEN_WORKFLOW_STATES:
            continue
        editor = reports.get(str(submission.get("report_id") or ""))
        if not editor or not editor.get("workflow_steps"):
            continue
        if service.repository.list_submission_approval_groups(
            str(submission.get("id") or ""),
            user_token=actor.user_token,
        ):
            continue
        service.approval_runtime.instantiate_initial_groups(submission, editor, actor)


def seed_deep_approval_actions(repository, actor: ActorContext, detail_count: int) -> None:
    assignments = repository.list_submission_approval_assignments(
        UI_VOLUME_DEEP_SUBMISSION_ID,
        user_token=actor.user_token,
    )
    if not assignments:
        return
    existing_actions = {
        str(row.get("id") or "")
        for row in repository.list_submission_approval_actions(
            UI_VOLUME_DEEP_SUBMISSION_ID,
            user_token=actor.user_token,
        )
    }
    action_types = (
        APPROVAL_ACTION_ASSIGNMENT_CREATED,
        APPROVAL_ACTION_ASSIGNMENT_ACTIVATED,
        APPROVAL_ACTION_APPROVE,
        APPROVAL_ACTION_DENY,
    )
    for index in range(1, detail_count + 1):
        action_id = f"APACT-VOL-{index:03d}"
        if action_id in existing_actions:
            continue
        assignment = assignments[(index - 1) % len(assignments)]
        repository.add_approval_action(
            {
                "id": action_id,
                "submission_id": UI_VOLUME_DEEP_SUBMISSION_ID,
                "group_id": assignment["group_id"],
                "assignment_id": assignment["id"],
                "action_type": action_types[(index - 1) % len(action_types)],
                "comments": f"Seeded approval action {index:03d} for deep workflow history.",
                "metadata_json": {"source": "ui-volume", "sequence": index},
                "created_at": _seed_timestamp(index),
            },
            actor,
        )


def _summary_counts(repository) -> dict[str, int]:
    counts: dict[str, int] = {}
    for label, table_name in (
        ("reports", tables.REPORT_DEFINITIONS),
        ("submissions", tables.SUBMISSION_INSTANCES),
        ("approval_assignments", tables.SUBMISSION_APPROVAL_ASSIGNMENTS),
        ("approval_actions", tables.SUBMISSION_APPROVAL_ACTIONS),
        ("adhoc_requests", tables.ADHOC_REQUESTS),
        ("report_change_requests", tables.REPORT_CHANGE_REQUESTS),
        ("access_requests", tables.ACCESS_REQUESTS),
        ("email_templates", tables.EMAIL_TEMPLATES),
        ("audit_events", tables.AUDIT_LOG),
        ("export_jobs", tables.EXPORT_JOBS),
    ):
        row = repository._fetch_one_sql(
            "shared/select_count.sql",
            table=repository.qualify(table_name),
        )
        counts[label] = 0 if row is None else int(row["total"])
    return counts


def _seed_timestamp(index: int) -> str:
    month_number = ((index - 1) % 12) + 1
    day = ((index - 1) % 28) + 1
    return f"2026-{month_number:02d}-{day:02d}T18:00:00Z"


__all__ = [
    "UiVolumeApprovalRuntimeFacade",
    "UiVolumeNotificationService",
    "UiVolumeSeedOptions",
    "UiVolumeSeedSummary",
    "instantiate_submission_runtime",
    "seed_ui_volume_runtime",
    "seed_deep_approval_actions",
]
