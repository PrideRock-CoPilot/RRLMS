# Breadcrumbs: backend > app > services > admin service
# Purpose: Implement the admin service service behavior for the backend domain layer.
# Public contract: Exports the module surface used by adjacent features and callers.
from __future__ import annotations

from typing import Any

from ..domain.constants import ROLE_MANAGER
from ..lib.auth import ActorContext
from ..lib.config_cache import ConfigDataCache
from ..lib.tabular_exports import ExportFile, build_tabular_export
from ..lib.url_validation import validate_email_template_payload
from ..repositories.rrlms_repository import RrlmsRepository



# Section: module implementation

class AdminService:
    def __init__(self, repository: RrlmsRepository, authorization_service: Any | None = None):
        self.repository = repository
        self.authorization_service = authorization_service
        cache_ttl = getattr(getattr(repository, "settings", None), "config_cache_ttl_seconds", None)
        self._config_cache = ConfigDataCache(
            ttl_seconds=cache_ttl if isinstance(cache_ttl, int) else 120
        )

    def get_dashboard(self, actor: ActorContext) -> dict[str, Any]:
        return self.repository.get_dashboard(actor)

    def get_admin_config(self, actor: ActorContext) -> dict[str, Any]:
        return self._config_cache.get_or_load(
            "admin_config",
            lambda: self.repository.get_admin_config(user_token=actor.user_token),
        )

    def get_report_form_config(self, actor: ActorContext) -> dict[str, Any]:
        return self._config_cache.get_or_load(
            "report_form_config",
            lambda: self.repository.get_report_form_config(user_token=actor.user_token),
        )

    def invalidate_config_cache(self) -> None:
        """Drop cached config data after a write so the next read is fresh."""
        self._config_cache.invalidate()

    def create_config_value(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        result = self.repository.create_config_value(payload, actor)
        self.invalidate_config_cache()
        return result

    def end_config_value(self, config_value_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        result = self.repository.end_config_value(config_value_id, payload, actor)
        self.invalidate_config_cache()
        return result

    def create_holiday(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        result = self.repository.create_holiday(payload, actor)
        self.invalidate_config_cache()
        return result

    def create_role_scope(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        result = self.repository.create_role_scope(payload, actor)
        self.invalidate_config_cache()
        return result

    def create_notification_rule(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        result = self.repository.create_notification_rule(payload, actor)
        self.invalidate_config_cache()
        return result

    def create_sla_profile(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        result = self.repository.create_sla_profile(payload, actor)
        self.invalidate_config_cache()
        return result

    def archive_export_job(self, export_job_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.repository.archive_export_job(export_job_id, actor)

    def list_audit_log(self, actor: ActorContext, filters: dict[str, Any] | None = None) -> dict[str, Any]:
        return self.repository.list_audit_log(filters, user_token=actor.user_token)

    def get_audit_stats(self, actor: ActorContext) -> dict[str, Any]:
        return self.repository.get_audit_stats(user_token=actor.user_token)

    def export_audit_log(
        self,
        actor: ActorContext,
        filters: dict[str, Any] | None = None,
        export_format: str = "csv",
    ) -> ExportFile:
        events = self.repository.list_audit_log(filters, user_token=actor.user_token).get("events", [])
        headers = ["Timestamp (UTC)", "Entity", "Action", "Actor", "Reason", "Comments"]
        rows = [
            [
                event.get("timestamp", ""),
                event.get("entity", ""),
                event.get("action", ""),
                event.get("actor", ""),
                event.get("reason", ""),
                event.get("comments", ""),
            ]
            for event in events
        ]
        return build_tabular_export(
            file_stem="rrlms-audit-log",
            title="RRLMS Audit Log",
            headers=headers,
            rows=rows,
            export_format=export_format,
        )

    def list_approval_history(self, actor: ActorContext) -> list[dict[str, Any]]:
        approvals = self.repository.list_approval_history(user_token=actor.user_token)
        return self._filter_approval_history_for_actor(approvals, actor)

    def export_approval_history(
        self,
        actor: ActorContext,
        filters: dict[str, Any] | None = None,
        export_format: str = "csv",
    ) -> ExportFile:
        filters = filters or {}
        approvals = self.list_approval_history(actor)
        search_term = str(filters.get("search") or "").strip().lower()
        status_filter = str(filters.get("status") or "All").strip()
        role_filter = str(filters.get("role") or "All").strip()

        filtered = [
            approval
            for approval in approvals
            if self._matches_approval_history_filters(
                approval,
                search_term=search_term,
                status_filter=status_filter,
                role_filter=role_filter,
            )
        ]
        headers = [
            "Approval ID",
            "Submission",
            "Report Name",
            "Step Name",
            "Approver",
            "Approver Role",
            "Status",
            "Actioned At",
            "Created At",
            "Comments",
        ]
        rows = [
            [
                item.get("id", ""),
                item.get("submission_id", ""),
                item.get("report_name", ""),
                item.get("step_name", ""),
                item.get("approver_name", ""),
                item.get("approver_role", ""),
                item.get("approval_status", ""),
                item.get("approved_at", "") or "",
                item.get("created_at", "") or "",
                item.get("comments", "") or "",
            ]
            for item in filtered
        ]
        return build_tabular_export(
            file_stem="rrlms-approval-history",
            title="RRLMS Approval History",
            headers=headers,
            rows=rows,
            export_format=export_format,
        )

    def _matches_approval_history_filters(
        self,
        approval: dict[str, Any],
        *,
        search_term: str,
        status_filter: str,
        role_filter: str,
    ) -> bool:
        if search_term:
            haystacks = [
                str(approval.get("submission_id", "")).lower(),
                str(approval.get("report_name", "")).lower(),
                str(approval.get("approver_name", "")).lower(),
                str(approval.get("step_name", "")).lower(),
            ]
            if not any(search_term in value for value in haystacks):
                return False

        if status_filter not in {"", "All"} and approval.get("approval_status") != status_filter:
            return False

        if role_filter not in {"", "All"} and approval.get("approver_role") != role_filter:
            return False

        return True

    def _filter_approval_history_for_actor(
        self,
        approvals: list[dict[str, Any]],
        actor: ActorContext,
    ) -> list[dict[str, Any]]:
        if self.authorization_service is None or actor.has_role("ADMIN"):
            return approvals

        visible_submission_ids = {
            str(submission.get("id") or "")
            for submission in self.repository.list_submissions(user_token=actor.user_token)
            if self.authorization_service.can_access_submission(
                actor,
                submission,
                minimum_role=ROLE_MANAGER,
            )
        }
        return [
            approval
            for approval in approvals
            if str(approval.get("submission_id") or "") in visible_submission_ids
        ]

    def list_email_templates(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.repository.list_email_templates(user_token=actor.user_token)

    def save_email_template(self, template_id: str | None, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        validate_email_template_payload(payload)
        return self.repository.save_email_template(template_id, payload, actor)

    def set_default_email_template(self, template_id: str, actor: ActorContext) -> None:
        self.repository.set_default_email_template(template_id, actor)

    def deactivate_email_template(self, template_id: str, actor: ActorContext) -> bool:
        return self.repository.deactivate_email_template(template_id, actor)