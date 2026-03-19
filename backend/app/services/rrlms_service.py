from __future__ import annotations

from typing import Any

from fastapi import Request

from ..config import Settings
from ..lib.auth import ActorContext
from ..lib.identity_directory import IdentityDirectory
from ..lib.tabular_exports import ExportFile
from ..repositories.rrlms_repository import RrlmsRepository
from .access_control_service import AccessControlService
from .admin_service import AdminService
from .analytics_service import AnalyticsService
from .authorization_service import AuthorizationService
from .catalog_service import CatalogService
from .genie_service import GenieService
from .notification_service import NotificationService
from .submission_service import SubmissionService


class RrlmsService:
    def __init__(self, repository: RrlmsRepository, settings: Settings):
        self.repository = repository
        self.settings = settings
        self.identity_directory = IdentityDirectory(settings)
        self.authorization = AuthorizationService(repository, settings, self.identity_directory)
        self.notifications = NotificationService(repository, settings)
        self.catalog = CatalogService(repository)
        self.genie = GenieService(settings)
        self.admin = AdminService(repository, self.identity_directory)
        self.access_control = AccessControlService(repository, self.identity_directory)
        self.submissions = SubmissionService(
            repository,
            self.authorization,
            self.notifications,
        )
        self.analytics = AnalyticsService(
            repository,
            self.authorization,
            self.notifications,
        )

    def bootstrap(self) -> None:
        self.repository.bootstrap()

    def dispatch_pending_notifications(self) -> int:
        return self.notifications.dispatch_pending_events()

    def resolve_actor(self, request: Request) -> ActorContext:
        return self.authorization.resolve_actor(request)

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
        return self.submissions.apply_approval_action(submission_id, approval_id, payload, actor)

    def apply_submission_action(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.apply_submission_action(submission_id, payload, actor)

    def list_pending_approvals(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.submissions.list_pending_approvals(actor)

    def run_sla_scan(self, actor: ActorContext) -> dict[str, Any]:
        return self.submissions.run_sla_scan(actor)

    def get_admin_config(self, actor: ActorContext) -> dict[str, Any]:
        config = self.admin.get_admin_config(actor)
        config.update(self.access_control.build_admin_access_control(user_token=actor.user_token))
        return config

    def get_current_access_snapshot(self, actor: ActorContext) -> dict[str, Any]:
        return self.access_control.get_current_access_snapshot(actor)

    def list_current_user_agreements(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.access_control.list_user_agreements_for_user(
            actor.actor_email,
            user_token=actor.user_token,
        )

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

    def submit_access_request(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.access_control.submit_access_request(payload, actor)

    def review_access_request(self, request_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.access_control.review_access_request(request_id, payload, actor)

    def create_role_assignment(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.access_control.create_role_assignment(payload, actor)

    def deactivate_role_assignment(self, assignment_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.access_control.deactivate_role_assignment(assignment_id, actor)

    def create_user_agreement(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.access_control.create_user_agreement(payload, actor)

    def accept_user_agreement(self, agreement_id: str, request: Request, actor: ActorContext) -> dict[str, Any] | None:
        return self.access_control.accept_user_agreement(agreement_id, request, actor)

    def create_config_value(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.admin.create_config_value(payload, actor)

    def end_config_value(self, config_value_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.admin.end_config_value(config_value_id, payload, actor)

    def create_holiday(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.admin.create_holiday(payload, actor)

    def create_role_scope(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.admin.create_role_scope(payload, actor)

    def create_notification_rule(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.admin.create_notification_rule(payload, actor)

    def create_sla_profile(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.admin.create_sla_profile(payload, actor)

    def archive_export_job(self, export_job_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.admin.archive_export_job(export_job_id, actor)

    def get_audit_log(self, actor: ActorContext, filters: dict[str, Any] | None = None) -> dict[str, Any]:
        return self.admin.list_audit_log(actor, filters)

    def get_audit_stats(self, actor: ActorContext) -> dict[str, Any]:
        return self.admin.get_audit_stats(actor)

    def export_audit_log(
        self,
        actor: ActorContext,
        filters: dict[str, Any] | None = None,
        export_format: str = "csv",
    ) -> ExportFile:
        return self.admin.export_audit_log(actor, filters, export_format=export_format)

    def get_approval_history(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.admin.list_approval_history(actor)

    def export_approval_history(
        self,
        actor: ActorContext,
        filters: dict[str, Any] | None = None,
        export_format: str = "csv",
    ) -> ExportFile:
        return self.admin.export_approval_history(actor, filters, export_format=export_format)

    def get_analytics_summary(self, actor: ActorContext) -> dict[str, Any]:
        return self.analytics.get_summary(actor)

    def get_report_analytics(self, actor: ActorContext, filters: dict[str, Any]) -> dict[str, Any]:
        return self.analytics.get_report_data(actor, filters)

    def create_export_job(self, actor: ActorContext, payload: dict[str, Any]) -> dict[str, Any]:
        return self.analytics.create_export(actor, payload)

    def get_export_download(self, export_job_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.analytics.get_export_download(export_job_id, actor)

    def list_email_templates(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.admin.list_email_templates(actor)

    def save_email_template(self, template_id: str | None, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.admin.save_email_template(template_id, payload, actor)

    def set_default_email_template(self, template_id: str, actor: ActorContext) -> None:
        self.admin.set_default_email_template(template_id, actor)

    def deactivate_email_template(self, template_id: str, actor: ActorContext) -> bool:
        return self.admin.deactivate_email_template(template_id, actor)
