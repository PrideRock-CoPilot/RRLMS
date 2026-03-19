from __future__ import annotations

from typing import Any
from uuid import uuid4

from ..lib.auth import ActorContext
from ..sql import table_names as tables
from .base import _date_only, utc_now_iso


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
            "workflow_steps": self._parse_json(row.get("workflow_steps_json"), []),
            "workflow_timeline": self._parse_json(row.get("workflow_timeline_json"), {}),
            "layout_templates": layout_templates,
            "sql_queries": sql_queries,
            "storage_links": storage_links,
            "notes": notes,
            "comments": comments,
            "email_template": email_template,
        }

    def save_report(self, payload: dict[str, Any], actor: ActorContext, report_id: str | None = None) -> dict[str, Any]:
        now = utc_now_iso()
        existing = None
        current_id = report_id or payload.get("id")
        if current_id:
            existing = self._fetch_one_sql(
                "reports/select_report_definition_by_id.sql",
                [current_id],
                user_token=actor.user_token,
                table=self.qualify(tables.REPORT_DEFINITIONS),
            )

        if not current_id:
            current_id = self._next_id("RPT", tables.REPORT_DEFINITIONS)

        email_template = payload.get("email_template") or {}
        email_template_id = email_template.get("id") or payload.get("email_template_id") or "TMPL-DEFAULT"
        if email_template:
            self._upsert(
                tables.EMAIL_TEMPLATES,
                {
                    "id": email_template_id,
                    "name": email_template.get("name") or "Report Approval Template",
                    "subject": email_template.get("subject") or "Approval Required",
                    "logo_url": email_template.get("logoUrl") or email_template.get("logo_url") or "",
                    "brand_color": email_template.get("brandColor") or email_template.get("brand_color") or "#2d8b5f",
                    "blocks_json": email_template.get("blocks") or email_template.get("blocks_json") or [],
                    "is_default": 1 if email_template_id == "TMPL-DEFAULT" else 0,
                    "created_by": actor.actor_name,
                    "created_at": existing.get("created_at") if existing else now,
                    "updated_at": now,
                    "is_active": 1,
                },
                user_token=actor.user_token,
            )

        selected_layout_template_id = payload.get("selected_layout_template_id")
        layout_templates = payload.get("layout_templates") or []
        if not selected_layout_template_id and layout_templates:
            selected_layout_template_id = layout_templates[0].get("id")

        report_record = {
            "id": current_id,
            "report_name": payload.get("report_name", ""),
            "payor": payload.get("payor", ""),
            "state": payload.get("state", ""),
            "lob": payload.get("lob", ""),
            "regulatory_body": payload.get("regulatory_body", ""),
            "frequency": payload.get("frequency", "Monthly"),
            "due_day": int(payload["due_day"]) if payload.get("due_day") not in (None, "", "As Needed", "End of Quarter", "End of Year") else None,
            "sla_profile_id": payload.get("sla_profile_id"),
            "description": payload.get("description") or "",
            "submission_channel": payload.get("submission_channel") or "MANUAL",
            "selected_layout_template_id": selected_layout_template_id,
            "report_formats_json": payload.get("report_formats") or [],
            "approval_path_json": payload.get("approval_path") or [],
            "workflow_steps_json": payload.get("workflow_steps") or [],
            "workflow_timeline_json": payload.get("workflow_timeline") or {},
            "email_template_id": email_template_id,
            "is_active": int(existing.get("is_active", 1) if existing else 1),
            "created_at": existing.get("created_at") if existing else now,
            "created_by": existing.get("created_by") if existing else actor.actor_name,
            "updated_at": now,
            "updated_by": actor.actor_name,
            "deactivated_at": existing.get("deactivated_at") if existing else None,
            "deactivated_by": existing.get("deactivated_by") if existing else None,
        }
        self._upsert(tables.REPORT_DEFINITIONS, report_record, user_token=actor.user_token)

        self._sync_collection(
            tables.REPORT_LAYOUT_TEMPLATES,
            "report_id",
            current_id,
            payload.get("layout_templates") or [],
            actor,
            {
                "template_name": "New Layout Template",
                "version": "v1.0.0",
                "delimiter": ",",
                "include_headers": 1,
                "custom_header_row": "",
                "include_footers": 0,
                "footer_content": "",
                "filename_pattern": "{{REPORT_NAME}}_{{YYYY}}_{{MM}}.csv",
                "sections_json": [],
                "effective_date": None,
                "expiration_date": None,
                "created_by": actor.actor_name,
                "created_at": now,
                "is_active": 1,
            },
        )
        self._sync_collection(
            tables.REPORT_SQL_QUERIES,
            "report_id",
            current_id,
            payload.get("sql_queries") or [],
            actor,
            {
                "query_text": "",
                "version": "v1.0.0",
                "change_description": "",
                "created_by": actor.actor_name,
                "created_at": now,
                "is_active": 1,
            },
        )
        self._sync_collection(
            tables.REPORT_STORAGE_LINKS,
            "report_id",
            current_id,
            payload.get("storage_links") or [],
            actor,
            {
                "link_type": "SHAREPOINT",
                "link_url": "",
                "link_name": "",
                "description": "",
                "created_at": now,
                "is_active": 1,
            },
        )
        self._sync_collection(
            tables.REPORT_NOTES,
            "report_id",
            current_id,
            payload.get("notes") or [],
            actor,
            {
                "content": "",
                "author": actor.actor_name,
                "created_at": now,
                "is_pinned": 0,
                "is_active": 1,
            },
        )
        self._sync_collection(
            tables.REPORT_COMMENTS,
            "report_id",
            current_id,
            payload.get("comments") or [],
            actor,
            {
                "tab_context": "basic",
                "content": "",
                "author": actor.actor_name,
                "author_role": actor.actor_role,
                "created_at": now,
                "is_active": 1,
            },
        )

        action = "UPDATE" if existing else "CREATE"
        self._create_audit_event("report_definition", current_id, action, actor, changes=payload)
        return self.get_report_editor(current_id, user_token=actor.user_token) or report_record

    def _sync_collection(
        self,
        table_name: str,
        parent_field: str,
        parent_id: str,
        items: list[dict[str, Any]],
        actor: ActorContext,
        defaults: dict[str, Any],
    ) -> None:
        existing_rows = self._fetch_all_sql(
            "shared/select_ids_by_parent.sql",
            [parent_id],
            user_token=actor.user_token,
            table=self.qualify(table_name),
            parent_field=parent_field,
        )
        existing_ids = {row["id"] for row in existing_rows}
        incoming_ids: set[str] = set()
        now = utc_now_iso()

        for item in items:
            item_id = item.get("id") or f"{table_name.lower()}-{uuid4().hex[:12]}"
            incoming_ids.add(item_id)
            allowed_values = {
                key: item[key]
                for key in defaults
                if key in item
            }
            record = {
                **defaults,
                **allowed_values,
                "id": item_id,
                parent_field: parent_id,
                "created_at": item.get("created_at") or defaults.get("created_at") or now,
            }

            if table_name == tables.REPORT_LAYOUT_TEMPLATES:
                record["sections_json"] = item.get("sections") or item.get("sections_json") or []
                record["include_headers"] = item.get("include_headers", defaults.get("include_headers", 1))
                record["include_footers"] = item.get("include_footers", defaults.get("include_footers", 0))
            if table_name == tables.REPORT_NOTES:
                record["is_pinned"] = item.get("is_pinned", defaults.get("is_pinned", 0))

            if item_id in existing_ids:
                self._update(table_name, record, user_token=actor.user_token)
            else:
                self._insert(table_name, record, user_token=actor.user_token)

        for removed_id in existing_ids - incoming_ids:
            self._execute_sql(
                "shared/deactivate_record_by_id.sql",
                [removed_id],
                user_token=actor.user_token,
                table=self.qualify(table_name),
            )

    def set_report_active(self, report_id: str, active: bool, actor: ActorContext) -> dict[str, Any] | None:
        existing = self._fetch_one_sql(
            "reports/select_report_definition_by_id.sql",
            [report_id],
            user_token=actor.user_token,
            table=self.qualify(tables.REPORT_DEFINITIONS),
        )
        if not existing:
            return None

        now = utc_now_iso()
        existing["is_active"] = 1 if active else 0
        existing["updated_at"] = now
        existing["updated_by"] = actor.actor_name
        existing["deactivated_at"] = None if active else now
        existing["deactivated_by"] = None if active else actor.actor_name
        self._update(tables.REPORT_DEFINITIONS, existing, user_token=actor.user_token)
        self._create_audit_event(
            "report_definition",
            report_id,
            "ACTIVATE" if active else "DEACTIVATE",
            actor,
        )
        return self.get_report(report_id)
