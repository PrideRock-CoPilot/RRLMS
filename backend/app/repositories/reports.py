# Breadcrumbs: backend > app > repositories > reports
# Purpose: Own the reports persistence behavior for the backend data layer.
# Public contract: Exports the module surface used by adjacent features and callers.
from __future__ import annotations

from typing import Any

from ..lib.auth import ActorContext
from ..sql import table_names as tables
from .base import _date_only
from .report_collection_sync import sync_report_collection
from .report_mutations import save_report_definition, set_report_active_state



# Section: module implementation

class ReportRepositoryMixin:
    def _base_report_from_row(
        self,
        row: dict[str, Any],
        *,
        user_token: str | None = None,
    ) -> dict[str, Any]:
        active_query = self._fetch_one_sql(
            "reports/select_active_query_text_by_report.sql",
            [row["id"]],
            user_token=user_token,
            table=self.qualify(tables.REPORT_SQL_QUERIES),
        )
        layout = None
        if row.get("selected_layout_template_id"):
            layout = self._fetch_one_sql(
                "reports/select_layout_version_by_template.sql",
                [row["selected_layout_template_id"]],
                user_token=user_token,
                table=self.qualify(tables.REPORT_LAYOUT_TEMPLATES),
            )

        return {
            "id": row["id"],
            "report_name": row["report_name"],
            "payor": row["payor"],
            "state": row["state"],
            "lob": row["lob"],
            "regulatory_body": row["regulatory_body"],
            "frequency": row["frequency"],
            "due_day": row.get("due_day"),
            "sla_profile_id": row.get("sla_profile_id"),
            "description": row.get("description") or "",
            "queries": (active_query or {}).get("query_text", ""),
            "report_formats": self._parse_json(row.get("report_formats_json"), []),
            "submission_channel": row.get("submission_channel") or "",
            "layout_version": (layout or {}).get("version", ""),
            "approval_path": self._parse_json(row.get("approval_path_json"), []),
            "workflow_steps": self._parse_json(row.get("workflow_steps_json"), []),
            "is_active": int(row.get("is_active", 1)),
            "created_at": _date_only(row.get("created_at")),
            "created_by": row.get("created_by") or "",
            "updated_at": _date_only(row.get("updated_at")),
            "updated_by": row.get("updated_by") or "",
            "deactivated_at": _date_only(row.get("deactivated_at")),
            "deactivated_by": row.get("deactivated_by"),
        }

    def list_reports(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        rows = self._fetch_all_sql(
            "reports/select_all_report_definitions.sql",
            user_token=user_token,
            table=self.qualify(tables.REPORT_DEFINITIONS),
        )
        return [self._base_report_from_row(row, user_token=user_token) for row in rows]

    def get_report(self, report_id: str, *, user_token: str | None = None) -> dict[str, Any] | None:
        row = self._fetch_one_sql(
            "reports/select_report_definition_by_id.sql",
            [report_id],
            user_token=user_token,
            table=self.qualify(tables.REPORT_DEFINITIONS),
        )
        if not row:
            return None
        return self._base_report_from_row(row, user_token=user_token)

    def get_report_runtime_definition(
        self,
        report_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        row = self._fetch_one_sql(
            "reports/select_report_definition_by_id.sql",
            [report_id],
            user_token=user_token,
            table=self.qualify(tables.REPORT_DEFINITIONS),
        )
        if not row:
            return None

        layout = None
        if row.get("selected_layout_template_id"):
            layout = self._fetch_one_sql(
                "reports/select_layout_version_by_template.sql",
                [row["selected_layout_template_id"]],
                user_token=user_token,
                table=self.qualify(tables.REPORT_LAYOUT_TEMPLATES),
            )

        return {
            "id": row["id"],
            "report_id": row["id"],
            "report_name": row["report_name"],
            "payor": row["payor"],
            "state": row["state"],
            "lob": row["lob"],
            "regulatory_body": row["regulatory_body"],
            "frequency": row["frequency"],
            "due_day": row.get("due_day"),
            "sla_profile_id": row.get("sla_profile_id"),
            "description": row.get("description") or "",
            "report_formats": self._parse_json(row.get("report_formats_json"), []),
            "submission_channel": row.get("submission_channel") or "",
            "layout_version": (layout or {}).get("version", ""),
            "approval_path": self._parse_json(row.get("approval_path_json"), []),
            "workflow_steps": self._parse_json(row.get("workflow_steps_json"), []),
            "workflow_timeline": self._parse_json(row.get("workflow_timeline_json"), {}),
            "selected_layout_template_id": row.get("selected_layout_template_id"),
            "email_template_id": row.get("email_template_id"),
            "is_active": int(row.get("is_active", 1)),
        }

    def get_report_editor(self, report_id: str, *, user_token: str | None = None) -> dict[str, Any] | None:
        row = self._fetch_one_sql(
            "reports/select_report_definition_by_id.sql",
            [report_id],
            user_token=user_token,
            table=self.qualify(tables.REPORT_DEFINITIONS),
        )
        if not row:
            return None

        report = self._base_report_from_row(row, user_token=user_token)
        layout_templates = self._fetch_all_sql(
            "reports/select_report_layout_templates_by_report.sql",
            [report_id],
            user_token=user_token,
            table=self.qualify(tables.REPORT_LAYOUT_TEMPLATES),
        )
        sql_queries = self._fetch_all_sql(
            "reports/select_report_sql_queries_by_report.sql",
            [report_id],
            user_token=user_token,
            table=self.qualify(tables.REPORT_SQL_QUERIES),
        )
        storage_links = self._fetch_all_sql(
            "reports/select_report_storage_links_by_report.sql",
            [report_id],
            user_token=user_token,
            table=self.qualify(tables.REPORT_STORAGE_LINKS),
        )
        notes = self._fetch_all_sql(
            "reports/select_report_notes_by_report.sql",
            [report_id],
            user_token=user_token,
            table=self.qualify(tables.REPORT_NOTES),
        )
        comments = self._fetch_all_sql(
            "reports/select_report_comments_by_report.sql",
            [report_id],
            user_token=user_token,
            table=self.qualify(tables.REPORT_COMMENTS),
        )
        email_template = None
        if row.get("email_template_id"):
            email_template = self._fetch_one_sql(
                "email/select_email_template_by_id.sql",
                [row["email_template_id"]],
                user_token=user_token,
                table=self.qualify(tables.EMAIL_TEMPLATES),
            )

        for template in layout_templates:
            template["sections_json"] = self._parse_json(template.get("sections_json"), [])
            template["include_headers"] = bool(template.get("include_headers", 0))
            template["include_footers"] = bool(template.get("include_footers", 0))

        for query in sql_queries:
            query["is_active"] = bool(query.get("is_active", 0))

        for note in notes:
            note["is_pinned"] = bool(note.get("is_pinned", 0))

        if email_template:
            email_template["blocks_json"] = self._parse_json(
                email_template.get("blocks_json"), []
            )

        return {
            **report,
            "selected_layout_template_id": row.get("selected_layout_template_id"),
            "workflow_timeline": self._parse_json(row.get("workflow_timeline_json"), {}),
            "layout_templates": layout_templates,
            "sql_queries": sql_queries,
            "storage_links": storage_links,
            "notes": notes,
            "comments": comments,
            "email_template": email_template,
        }

    def save_report(self, payload: dict[str, Any], actor: ActorContext, report_id: str | None = None) -> dict[str, Any]:
        return save_report_definition(self, payload, actor, report_id=report_id)

    def _sync_collection(
        self,
        table_name: str,
        parent_field: str,
        parent_id: str,
        items: list[dict[str, Any]],
        actor: ActorContext,
        defaults: dict[str, Any],
    ) -> None:
        sync_report_collection(self, table_name, parent_field, parent_id, items, actor, defaults)

    def set_report_active(self, report_id: str, active: bool, actor: ActorContext) -> dict[str, Any] | None:
        return set_report_active_state(self, report_id, active, actor)
