from __future__ import annotations

from typing import Any

from ..lib.auth import ActorContext
from ..lib.identity_directory import IdentityDirectory
from ..lib.tabular_exports import ExportFile, build_tabular_export
from ..lib.url_validation import validate_email_template_payload
from ..repositories.rrlms_repository import RrlmsRepository


class AdminService:
    def __init__(self, repository: RrlmsRepository, identity_directory: IdentityDirectory):
        self.repository = repository
        self.identity_directory = identity_directory

    def get_dashboard(self, actor: ActorContext) -> dict[str, Any]:
        return self.repository.get_dashboard(actor)

    def get_admin_config(self, actor: ActorContext) -> dict[str, Any]:
        config = self.repository.get_admin_config(user_token=actor.user_token)
        config["directoryUsers"] = [
            {
                "id": user.id,
                "displayName": user.display_name,
                "email": user.email,
                "userName": user.user_name,
                "groups": list(user.groups),
            }
            for user in self.identity_directory.list_users(limit=100)
        ]
        config["directoryGroups"] = [
            {"id": group.id, "displayName": group.display_name}
            for group in self.identity_directory.list_groups(limit=100)
        ]
        return config

    def create_config_value(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.repository.create_config_value(payload, actor)

    def end_config_value(self, config_value_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.repository.end_config_value(config_value_id, payload, actor)

    def create_holiday(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.repository.create_holiday(payload, actor)

    def create_role_scope(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.repository.create_role_scope(payload, actor)

    def create_notification_rule(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.repository.create_notification_rule(payload, actor)

    def create_sla_profile(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.repository.create_sla_profile(payload, actor)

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
        return self.repository.list_approval_history(user_token=actor.user_token)

    def export_approval_history(
        self,
        actor: ActorContext,
        filters: dict[str, Any] | None = None,
        export_format: str = "csv",
    ) -> ExportFile:
        filters = filters or {}
        approvals = self.repository.list_approval_history(user_token=actor.user_token)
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

    def list_email_templates(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.repository.list_email_templates(user_token=actor.user_token)

    def save_email_template(self, template_id: str | None, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        validate_email_template_payload(payload)
        return self.repository.save_email_template(template_id, payload, actor)

    def set_default_email_template(self, template_id: str, actor: ActorContext) -> None:
        self.repository.set_default_email_template(template_id, actor)

    def deactivate_email_template(self, template_id: str, actor: ActorContext) -> bool:
        return self.repository.deactivate_email_template(template_id, actor)
