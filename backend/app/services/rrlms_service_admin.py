# Breadcrumbs: backend > app > services > rrlms service admin
# Purpose: Hold the admin, access-control, and configuration facade methods for the RrlmsService entrypoint.
# Public contract: Exports RrlmsServiceAdminMixin mixed into RrlmsService to keep the public facade under file-size limits.
from __future__ import annotations

from typing import Any

from fastapi import Request

from ..lib.auth import ActorContext
from ..lib.tabular_exports import ExportFile


# Section: admin and access facade methods

class RrlmsServiceAdminMixin:
    def get_admin_config(self, actor: ActorContext) -> dict[str, Any]:
        config = self.admin.get_admin_config(actor)
        config.update(self.access_control.build_admin_access_control(user_token=actor.user_token))
        return config

    def get_runtime_metrics(self, actor: ActorContext) -> dict[str, Any]:
        return self.runtime_metrics.snapshot(
            sql_gateway=self.repository.db.runtime_metrics_snapshot(),
        )

    def get_report_form_config(self, actor: ActorContext) -> dict[str, Any]:
        return self.admin.get_report_form_config(actor)

    def get_current_access_snapshot(self, actor: ActorContext) -> dict[str, Any]:
        return self.access_control.get_current_access_snapshot(actor)

    def list_current_user_agreements(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.access_control.list_user_agreements_for_user(actor.actor_email, user_token=actor.user_token)

    def submit_access_request(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.access_control.submit_access_request(payload, actor)

    def review_access_request(self, request_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        result = self.access_control.review_access_request(request_id, payload, actor)
        if result is not None:
            self.authorization.invalidate_cache()
        return result

    def create_role_assignment(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        record = self.access_control.create_role_assignment(payload, actor)
        self.authorization.invalidate_cache()
        return record

    def deactivate_role_assignment(self, assignment_id: str, actor: ActorContext) -> dict[str, Any] | None:
        record = self.access_control.deactivate_role_assignment(assignment_id, actor)
        if record is not None:
            self.authorization.invalidate_cache()
        return record

    def create_user_agreement(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.access_control.create_user_agreement(payload, actor)

    def accept_user_agreement(self, agreement_id: str, request: Request, actor: ActorContext) -> dict[str, Any] | None:
        return self.access_control.accept_user_agreement(agreement_id, request, actor)

    def create_config_value(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        record = self.admin.create_config_value(payload, actor)
        self.authorization.invalidate_cache()
        return record

    def end_config_value(self, config_value_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        record = self.admin.end_config_value(config_value_id, payload, actor)
        self.authorization.invalidate_cache()
        return record

    def create_holiday(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.admin.create_holiday(payload, actor)

    def create_role_scope(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        record = self.admin.create_role_scope(payload, actor)
        self.authorization.invalidate_cache()
        return record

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

    def export_audit_log(self, actor: ActorContext, filters: dict[str, Any] | None = None, export_format: str = "csv") -> ExportFile:
        return self.admin.export_audit_log(actor, filters, export_format=export_format)

    def get_approval_history(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.admin.list_approval_history(actor)

    def export_approval_history(self, actor: ActorContext, filters: dict[str, Any] | None = None, export_format: str = "csv") -> ExportFile:
        return self.admin.export_approval_history(actor, filters, export_format=export_format)

    def list_email_templates(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.admin.list_email_templates(actor)

    def save_email_template(self, template_id: str | None, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.admin.save_email_template(template_id, payload, actor)

    def set_default_email_template(self, template_id: str, actor: ActorContext) -> None:
        self.admin.set_default_email_template(template_id, actor)

    def deactivate_email_template(self, template_id: str, actor: ActorContext) -> bool:
        return self.admin.deactivate_email_template(template_id, actor)
