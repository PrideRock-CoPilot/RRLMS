# Breadcrumbs: backend > app > services > submission service
# Purpose: Own the stable submission service facade for workflow, approvals, and SLA operations.
# Public contract: Exports submission service methods used by the backend API layer.
from __future__ import annotations

from typing import Any

from ..lib.auth import ActorContext
from ..repositories.rrlms_repository import RrlmsRepository
from .authorization_service import AuthorizationService
from .notification_service import NotificationService
from .submission_service_lifecycle import apply_submission_action
from .submission_service_governance import (
    add_submission_attestation,
    add_submission_corrective_action,
    add_submission_evidence,
    add_submission_external_event,
    run_governance_scan,
    update_submission_attestation,
    update_submission_corrective_action,
)
from .submission_service_packages import (
    build_submission_packages,
    enrich_submission_detail,
    holiday_dates_for_state,
    pending_approval_items_from_packages,
    report_editor_for_submission,
    require_visible_submission_record,
    submission_action_title,
    visible_submission_packages,
)
from .submission_service_reads import (
    add_submission_artifact,
    add_submission_comment,
    add_submission_task,
    archive_submission_artifact,
    get_dashboard,
    get_submission_detail,
    list_pending_approvals,
    list_submissions,
    update_submission_task,
)
from .submission_service_sla import run_sla_scan
from .submission_service_start import create_resubmission, start_submission, update_submission_due_dates


# Section: submission service facade

class SubmissionService:
    def __init__(
        self,
        repository: RrlmsRepository,
        authorization_service: AuthorizationService,
        notification_service: NotificationService,
        approval_runtime,
        approval_automation,
    ):
        self.repository = repository
        self.authorization_service = authorization_service
        self.notification_service = notification_service
        self.approval_runtime = approval_runtime
        self.approval_automation = approval_automation

    def list_submissions(self, filters: dict[str, Any] | None = None, actor: ActorContext | None = None) -> list[dict[str, Any]]:
        return list_submissions(self, filters, actor)

    def get_submission_detail(self, submission_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return get_submission_detail(self, submission_id, actor)

    def get_dashboard(self, actor: ActorContext) -> dict[str, Any]:
        return get_dashboard(self, actor)

    def list_pending_approvals(self, actor: ActorContext) -> list[dict[str, Any]]:
        return list_pending_approvals(self, actor)

    def add_submission_task(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return add_submission_task(self, submission_id, payload, actor)

    def update_submission_task(
        self,
        submission_id: str,
        task_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return update_submission_task(self, submission_id, task_id, payload, actor)

    def add_submission_artifact(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return add_submission_artifact(self, submission_id, payload, actor)

    def archive_submission_artifact(self, submission_id: str, artifact_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return archive_submission_artifact(self, submission_id, artifact_id, actor)

    def add_submission_comment(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return add_submission_comment(self, submission_id, payload, actor)

    def start_submission(self, report_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return start_submission(self, report_id, payload, actor)

    def apply_submission_action(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return apply_submission_action(self, submission_id, payload, actor)

    def run_sla_scan(self, actor: ActorContext) -> dict[str, int]:
        return run_sla_scan(self, actor)

    def add_submission_attestation(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return add_submission_attestation(self, submission_id, payload, actor)

    def update_submission_attestation(
        self,
        submission_id: str,
        attestation_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return update_submission_attestation(self, submission_id, attestation_id, payload, actor)

    def add_submission_external_event(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return add_submission_external_event(self, submission_id, payload, actor)

    def add_submission_evidence(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return add_submission_evidence(self, submission_id, payload, actor)

    def add_submission_corrective_action(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return add_submission_corrective_action(self, submission_id, payload, actor)

    def update_submission_corrective_action(
        self,
        submission_id: str,
        corrective_action_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return update_submission_corrective_action(self, submission_id, corrective_action_id, payload, actor)

    def run_governance_scan(self, actor: ActorContext) -> dict[str, int]:
        return run_governance_scan(self, actor)

    def _create_resubmission(self, submission: dict[str, Any], payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return create_resubmission(self, submission, payload, actor)

    def _update_submission_due_dates(self, submission: dict[str, Any], due_to_state_value: str, actor: ActorContext) -> None:
        update_submission_due_dates(self, submission, due_to_state_value, actor)

    def _build_submission_packages(self, submissions: list[dict[str, Any]], *, user_token: str | None = None) -> list[dict[str, Any]]:
        return build_submission_packages(self, submissions, user_token=user_token)

    def _enrich_submission_detail(self, detail: dict[str, Any], *, user_token: str | None = None) -> dict[str, Any]:
        return enrich_submission_detail(self, detail, user_token=user_token)

    def _pending_approval_items_from_packages(self, packages: list[dict[str, Any]], actor: ActorContext) -> list[dict[str, Any]]:
        return pending_approval_items_from_packages(self, packages, actor)

    def _report_editor(
        self,
        report_id: str | None,
        report_editor_cache: dict[str, dict[str, Any] | None],
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return report_editor_for_submission(self, report_id, report_editor_cache, user_token=user_token)

    def _holiday_dates(self, state: str | None, holiday_cache: dict[str, set], *, user_token: str | None = None) -> set:
        return holiday_dates_for_state(self, state, holiday_cache, user_token=user_token)

    def _visible_submission_packages(self, packages: list[dict[str, Any]], actor: ActorContext) -> list[dict[str, Any]]:
        return visible_submission_packages(self, packages, actor)

    def _require_visible_submission_record(self, submission_id: str, actor: ActorContext) -> dict[str, Any]:
        return require_visible_submission_record(self, submission_id, actor)

    @staticmethod
    def _submission_action_title(action: str) -> str:
        return submission_action_title(action)
