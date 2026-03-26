# Breadcrumbs: backend > app > repositories > admin
# Purpose: Own the stable admin repository facade for dashboard, config, audit, and export persistence.
# Public contract: Exports the admin repository methods used by backend services and API routes.
from __future__ import annotations

from typing import Any

from ..lib.auth import ActorContext
from .admin_audit_analytics import (
    get_analytics_summary,
    get_audit_stats,
    list_approval_history,
    list_audit_log,
)
from .admin_dashboard import get_dashboard
from .admin_config_queries import (
    get_admin_config,
    get_report_form_config,
    get_sla_profile,
    list_config_value_rows,
    list_holiday_rows,
    list_notification_events,
    list_notification_rule_rows,
    list_role_scope_rows,
)
from .admin_email_templates import (
    deactivate_email_template,
    list_email_templates,
    save_email_template,
    set_default_email_template,
)
from .admin_exports import (
    archive_export_job,
    create_export_job,
    get_export_artifact,
    get_export_job,
    save_export_artifact,
    update_export_job,
)
from .admin_mutations import (
    create_config_value,
    create_holiday,
    create_notification_event,
    create_notification_rule,
    create_role_scope,
    create_sla_profile,
    end_config_value,
    update_notification_event,
)


# Section: admin repository facade

class AdminRepositoryMixin:
    def get_dashboard(self, actor: ActorContext) -> dict[str, Any]:
        return get_dashboard(self, actor)

    def list_config_value_rows(
        self,
        config_type: str | None = None,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_config_value_rows(self, config_type, user_token=user_token)

    def list_role_scope_rows(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_role_scope_rows(self, user_token=user_token)

    def get_sla_profile(self, sla_profile_id: str | None, *, user_token: str | None = None) -> dict[str, Any] | None:
        return get_sla_profile(self, sla_profile_id, user_token=user_token)

    def list_holiday_rows(
        self,
        market_state: str | None = None,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_holiday_rows(self, market_state, user_token=user_token)

    def list_notification_rule_rows(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_notification_rule_rows(self, user_token=user_token)

    def list_notification_events(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_notification_events(self, user_token=user_token)

    def get_report_form_config(self, *, user_token: str | None = None) -> dict[str, Any]:
        return get_report_form_config(self, user_token=user_token)

    def get_admin_config(self, *, user_token: str | None = None) -> dict[str, Any]:
        return get_admin_config(self, user_token=user_token)

    def create_config_value(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return create_config_value(self, payload, actor)

    def end_config_value(self, config_value_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return end_config_value(self, config_value_id, payload, actor)

    def create_holiday(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return create_holiday(self, payload, actor)

    def create_role_scope(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return create_role_scope(self, payload, actor)

    def create_notification_rule(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return create_notification_rule(self, payload, actor)

    def create_notification_event(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return create_notification_event(self, payload, actor)

    def update_notification_event(self, event_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return update_notification_event(self, event_id, payload, actor)

    def create_sla_profile(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return create_sla_profile(self, payload, actor)

    def list_audit_log(
        self,
        filters: dict[str, Any] | None = None,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any]:
        return list_audit_log(self, filters, user_token=user_token)

    def get_audit_stats(self, *, user_token: str | None = None) -> dict[str, Any]:
        return get_audit_stats(self, user_token=user_token)

    def list_approval_history(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_approval_history(self, user_token=user_token)

    def get_analytics_summary(self, *, user_token: str | None = None) -> dict[str, Any]:
        return get_analytics_summary(self, user_token=user_token)

    def create_export_job(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return create_export_job(self, payload, actor)

    def archive_export_job(self, export_job_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return archive_export_job(self, export_job_id, actor)

    def update_export_job(self, export_job_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return update_export_job(self, export_job_id, payload, actor)

    def get_export_job(
        self,
        export_job_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return get_export_job(self, export_job_id, user_token=user_token)

    def save_export_artifact(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return save_export_artifact(self, payload, actor)

    def get_export_artifact(
        self,
        export_job_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return get_export_artifact(self, export_job_id, user_token=user_token)

    def list_email_templates(self, *, user_token: str | None = None) -> list[dict[str, object]]:
        return list_email_templates(self, user_token=user_token)

    def save_email_template(self, template_id: str | None, payload: dict[str, object], actor: ActorContext) -> dict[str, object]:
        return save_email_template(self, template_id, payload, actor)

    def set_default_email_template(self, template_id: str, actor: ActorContext) -> None:
        set_default_email_template(self, template_id, actor)

    def deactivate_email_template(self, template_id: str, actor: ActorContext) -> bool:
        return deactivate_email_template(self, template_id, actor)
