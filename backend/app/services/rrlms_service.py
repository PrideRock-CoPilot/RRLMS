# Breadcrumbs: backend > app > services > rrlms service
# Purpose: Implement the rrlms service service behavior for the backend domain layer.
# Public contract: Exports the module surface used by adjacent features and callers.
from __future__ import annotations

from typing import Any

from fastapi import Request

from ..config import Settings
from ..lib.auth import ActorContext
from ..lib.identity_directory import IdentityDirectory
from ..repositories.rrlms_repository import RrlmsRepository
from .access_control_service import AccessControlService
from .admin_service import AdminService
from .approval_automation_service import ApprovalAutomationService
from .approval_runtime_service import ApprovalRuntimeService
from .analytics_service import AnalyticsService
from .authorization_service import AuthorizationService
from .catalog_service import CatalogService
from .genie_service import GenieService
from .notification_service import NotificationService
from .review_link_service import ReviewLinkService
from .rrlms_service_admin import RrlmsServiceAdminMixin
from .submission_service import SubmissionService


# Section: module implementation

class RrlmsService(RrlmsServiceAdminMixin):
    def __init__(self, repository: RrlmsRepository, settings: Settings):
        self.repository = repository
        self.settings = settings
        self.identity_directory = IdentityDirectory(settings)
        self.authorization = AuthorizationService(repository, settings, self.identity_directory)
        self.review_links = ReviewLinkService(repository, settings)
        self.notifications = NotificationService(repository, settings, self.review_links)
        self.catalog = CatalogService(repository)
        self.genie = GenieService(settings)
        self.admin = AdminService(repository)
        self.access_control = AccessControlService(repository, self.identity_directory)
        self.approval_runtime = ApprovalRuntimeService(
            repository,
            self.authorization,
            self.notifications,
            self.review_links,
        )
        self.approval_automation = ApprovalAutomationService(
            repository,
            self.approval_runtime,
        )
        self.submissions = SubmissionService(
            repository,
            self.authorization,
            self.notifications,
            self.approval_runtime,
            self.approval_automation,
        )
        self.analytics = AnalyticsService(
            repository,
            self.authorization,
            self.notifications,
        )

    def close(self) -> None:
        self.repository.close()

    def dispatch_pending_notifications(self) -> int:
        return self.notifications.dispatch_pending_events()

    def resolve_actor(self, request: Request) -> ActorContext:
        cached_actor = getattr(request.state, "rrlms_actor_context", None)
        if isinstance(cached_actor, ActorContext):
            return cached_actor
        actor = self.authorization.resolve_actor(request)
        request.state.rrlms_actor_context = actor
        return actor

    def require_authenticated_user(self, actor: ActorContext) -> None:
        self.authorization.ensure_authenticated_user(actor)

    def require_access_granted(self, actor: ActorContext) -> None:
        self.authorization.ensure_access_granted(actor)

    def require_minimum_role(self, actor: ActorContext, minimum_role: str) -> None:
        self.authorization.ensure_minimum_role(actor, minimum_role)

    def require_admin(self, actor: ActorContext) -> None:
        self.authorization.ensure_admin(actor)

    def get_dashboard(self, actor: ActorContext) -> dict[str, Any]:
        return self.submissions.get_dashboard(actor)

    def list_reports(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.catalog.list_reports(actor)

    def get_report(self, report_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.catalog.get_report(report_id, actor)

    def get_report_editor(self, report_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.catalog.get_report_editor(report_id, actor)

    def save_report(self, payload: dict[str, Any], actor: ActorContext, report_id: str | None = None) -> dict[str, Any]:
        return self.catalog.save_report(payload, actor, report_id=report_id)

    def set_report_active(self, report_id: str, active: bool, actor: ActorContext) -> dict[str, Any] | None:
        return self.catalog.set_report_active(report_id, active, actor)

    def list_submissions(self, actor: ActorContext, filters: dict[str, Any] | None = None) -> list[dict[str, Any]]:
        return self.submissions.list_submissions(filters, actor)

    def start_submission(self, report_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.start_submission(report_id, payload, actor)

    def get_submission_detail(self, submission_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.get_submission_detail(submission_id, actor)

    def add_submission_task(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.add_submission_task(submission_id, payload, actor)

    def update_submission_task(self, submission_id: str, task_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.update_submission_task(submission_id, task_id, payload, actor)

    def add_submission_artifact(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.add_submission_artifact(submission_id, payload, actor)

    def archive_submission_artifact(self, submission_id: str, artifact_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.archive_submission_artifact(submission_id, artifact_id, actor)

    def add_submission_comment(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.add_submission_comment(submission_id, payload, actor)

    def apply_approval_action(self, submission_id: str, approval_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.approval_runtime.apply_assignment_action(submission_id, approval_id, payload, actor)

    def get_submission_approval_groups(self, submission_id: str, actor: ActorContext) -> list[dict[str, Any]]:
        detail = self.get_submission_detail(submission_id, actor)
        return [] if not detail else detail.get("approval_groups", [])

    def get_approval_assignment_history(
        self,
        submission_id: str,
        assignment_id: str,
        actor: ActorContext,
    ) -> list[dict[str, Any]]:
        return self.approval_runtime.assignment_history(submission_id, assignment_id, actor)

    def remind_approval_assignment(
        self,
        submission_id: str,
        assignment_id: str,
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return self.approval_runtime.remind_assignment(submission_id, assignment_id, actor)

    def escalate_approval_assignment(
        self,
        submission_id: str,
        assignment_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return self.approval_runtime.escalate_assignment(submission_id, assignment_id, payload, actor)

    def delegate_approval_assignment(
        self,
        submission_id: str,
        assignment_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return self.approval_runtime.delegate_assignment(submission_id, assignment_id, payload, actor)

    def apply_submission_action(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.apply_submission_action(submission_id, payload, actor)

    def list_pending_approvals(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.approval_runtime.list_pending_assignments(actor)

    def run_sla_scan(self, actor: ActorContext) -> dict[str, Any]:
        return self.submissions.run_sla_scan(actor)

    def run_approval_automation(self, actor: ActorContext) -> dict[str, Any]:
        return self.approval_automation.run_once(actor)

    def list_approval_policies(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.repository.list_approval_policies(user_token=actor.user_token)

    def create_approval_policy(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.repository.save_approval_policy(payload, actor)

    def update_approval_policy(
        self,
        policy_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any]:
        return self.repository.save_approval_policy(payload, actor, policy_id=policy_id)

    def get_genie_shell_state(self, actor: ActorContext) -> dict[str, Any]:
        return self.genie.get_shell_state(actor)

    def list_genie_conversations(self, actor: ActorContext, *, page_size: int = 12) -> dict[str, Any]:
        return self.genie.list_conversations(actor, page_size=page_size)

    def list_genie_messages(self, actor: ActorContext, conversation_id: str) -> dict[str, Any]:
        return self.genie.list_messages(actor, conversation_id)

    def start_genie_conversation(self, actor: ActorContext, content: str) -> dict[str, Any]:
        return self.genie.start_conversation(actor, content)

    def create_genie_message(self, actor: ActorContext, conversation_id: str, content: str) -> dict[str, Any]:
        return self.genie.create_message(actor, conversation_id, content)

    def get_analytics_summary(self, actor: ActorContext) -> dict[str, Any]:
        return self.analytics.get_summary(actor)

    def get_report_analytics(self, actor: ActorContext, filters: dict[str, Any]) -> dict[str, Any]:
        return self.analytics.get_report_data(actor, filters)

    def create_export_job(self, actor: ActorContext, payload: dict[str, Any]) -> dict[str, Any]:
        return self.analytics.create_export(actor, payload)

    def get_export_download(self, export_job_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.analytics.get_export_download(export_job_id, actor)

    def resolve_review_link(self, token: str, actor: ActorContext) -> dict[str, Any]:
        return self.review_links.resolve_token(token, actor)

    def consume_review_link(self, token: str, actor: ActorContext) -> dict[str, Any]:
        return self.review_links.consume_token(token, actor)
