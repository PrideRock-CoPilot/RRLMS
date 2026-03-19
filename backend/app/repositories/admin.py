from __future__ import annotations

from typing import Any
from uuid import uuid4

from ..domain.constants import (
    NOTIFICATION_CHANNELS,
    NOTIFICATION_TRIGGERS,
    ROLE_NAMES,
)
from ..lib.auth import ActorContext
from ..sql import table_names as tables
from .base import _date_only, utc_now_iso


class AdminRepositoryMixin:
    def get_dashboard(self, actor: ActorContext) -> dict[str, Any]:
        submissions = self.list_submissions(user_token=actor.user_token)
        tasks = self._fetch_all_sql(
            "submissions/select_active_submission_tasks.sql",
            user_token=actor.user_token,
            table=self.qualify(tables.SUBMISSION_TASKS),
        )
        approvals = self._fetch_all_sql(
            "submissions/select_active_submission_approvals.sql",
            user_token=actor.user_token,
            table=self.qualify(tables.SUBMISSION_APPROVALS),
        )
        metrics = {
            "upcoming_due": len([item for item in submissions if item["risk_level"] == "NORMAL" and item["status"] != "Completed"]),
            "overdue_submissions": len([item for item in submissions if item["risk_level"] == "OVERDUE"]),
            "open_submissions": len([item for item in submissions if item["status"] != "Completed"]),
            "late_submissions": len([item for item in submissions if item["submitted_date"] and item["days_until_due"] < 0]),
            "failed_reviews": len([item for item in approvals if item["status"] == "Rejected"]),
            "open_sanctions": 0,
        }

        workload: dict[str, int] = {}
        for item in submissions:
            workload[item["state"]] = workload.get(item["state"], 0) + 1

        backlog: dict[str, int] = {}
        submission_lookup = {item["id"]: item for item in submissions}
        for task in tasks:
            if task["status"] in {"COMPLETED", "CANCELLED"}:
                continue
            state = submission_lookup.get(task["submission_id"], {}).get("state")
            if not state:
                continue
            backlog[state] = backlog.get(state, 0) + 1

        return {
            "auth": {
                "actor_name": actor.actor_name,
                "actor_role": actor.actor_role,
                "actor_email": actor.actor_email,
                "auth_mode": actor.auth_mode,
            },
            "metrics": metrics,
            "workload_by_state": [{"state": key, "count": value} for key, value in sorted(workload.items())],
            "task_backlog_by_state": [{"state": key, "open_tasks": value} for key, value in sorted(backlog.items())],
        }

    def list_role_scope_rows(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return self._fetch_all_sql(
            "config/select_active_role_scopes.sql",
            user_token=user_token,
            table=self.qualify(tables.ROLE_SCOPES),
        )

    def get_sla_profile(self, sla_profile_id: str | None, *, user_token: str | None = None) -> dict[str, Any] | None:
        if not sla_profile_id:
            return None
        rows = self._fetch_all_sql(
            "config/select_active_sla_profiles.sql",
            user_token=user_token,
            table=self.qualify(tables.SLA_PROFILES),
        )
        return next((row for row in rows if row["id"] == sla_profile_id), None)

    def list_holiday_rows(
        self,
        market_state: str | None = None,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        rows = self._fetch_all_sql(
            "config/select_active_holidays.sql",
            user_token=user_token,
            table=self.qualify(tables.HOLIDAYS),
        )
        if not market_state:
            return rows
        normalized = market_state.strip().lower()
        return [
            row
            for row in rows
            if str(row.get("market_state", "")).strip().lower() == normalized
        ]

    def list_notification_rule_rows(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return self._fetch_all_sql(
            "config/select_active_notification_rules.sql",
            user_token=user_token,
            table=self.qualify(tables.NOTIFICATION_RULES),
        )

    def list_notification_events(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return self._fetch_all_sql(
            "config/select_active_notification_events.sql",
            user_token=user_token,
            table=self.qualify(tables.NOTIFICATION_EVENTS),
        )

    def get_admin_config(self, *, user_token: str | None = None) -> dict[str, Any]:
        user_rows = self._fetch_all_sql(
            "config/select_active_users.sql",
            user_token=user_token,
            table=self.qualify(tables.USERS),
        )
        dropdown_rows = self._fetch_all_sql(
            "config/select_active_config_values.sql",
            user_token=user_token,
            table=self.qualify(tables.CONFIG_VALUES),
        )
        grouped: dict[str, list[dict[str, Any]]] = {}
        for row in dropdown_rows:
            grouped.setdefault(row["config_type"], []).append(
                {
                    "id": row["id"],
                    "value": row["display_value"],
                    "startDate": row["start_date"],
                    "endDate": row.get("end_date"),
                    "createdBy": row["created_by"],
                    "createdAt": _date_only(row["created_at"]),
                }
            )

        holiday_rows = self._fetch_all_sql(
            "config/select_active_holidays.sql",
            user_token=user_token,
            table=self.qualify(tables.HOLIDAYS),
        )
        holiday_calendars: dict[tuple[str, str, str], dict[str, Any]] = {}
        for row in holiday_rows:
            key = (row["calendar_code"], row["market_state"], row["name"])
            current = holiday_calendars.setdefault(
                key,
                {
                    "code": row["calendar_code"],
                    "marketState": row["market_state"],
                    "name": row["name"],
                    "dates": 0,
                    "holidayDates": [],
                },
            )
            current["dates"] += 1
            current["holidayDates"].append(row["holiday_date"])

        role_rows = self.list_role_scope_rows(user_token=user_token)
        notification_rows = self.list_notification_rule_rows(user_token=user_token)
        notification_events = self.list_notification_events(user_token=user_token)
        sla_rows = self._fetch_all_sql(
            "config/select_active_sla_profiles.sql",
            user_token=user_token,
            table=self.qualify(tables.SLA_PROFILES),
        )

        return {
            "users": [
                {
                    "id": row["id"],
                    "name": row["name"],
                    "email": row["email"],
                    "role": row["role"],
                }
                for row in user_rows
            ],
            "dropdowns": grouped,
            "holidayCalendars": list(holiday_calendars.values()),
            "roleScopes": [
                {
                    "id": row["id"],
                    "principal": row["principal"],
                    "role": row["role"],
                    "lob": row.get("lob") or "-",
                    "state": row.get("state") or "-",
                    "submissionState": row.get("submission_state") or "-",
                }
                for row in role_rows
            ],
            "notificationRules": [
                {
                    "id": row["id"],
                    "code": row["code"],
                    "trigger": row["trigger_event"],
                    "channel": row["channel"],
                    "recipients": row["recipients"],
                }
                for row in notification_rows
            ],
            "notificationEvents": [
                {
                    "id": row["id"],
                    "trigger": row["trigger_event"],
                    "channel": row["channel"],
                    "recipients": row["recipients"],
                    "status": row["status"],
                    "attempts": row.get("attempts") or 0,
                    "relatedEntity": f"{row['related_entity_type']}:{row['related_entity_id']}",
                    "createdAt": row["created_at"],
                    "sentAt": row.get("sent_at"),
                    "errorMessage": row.get("error_message") or "",
                }
                for row in notification_events
            ],
            "exportJobs": [
                {
                    "id": row["id"],
                    "requestedAt": row["requested_at"],
                    "type": row["job_type"],
                    "format": row["format"],
                    "status": row["status"],
                    "runs": row["runs"],
                    "requestedBy": row["requested_by"],
                    "downloadUrl": row.get("download_url") or "",
                }
                for row in self._fetch_all_sql(
                    "analytics/select_active_export_jobs.sql",
                    user_token=user_token,
                    table=self.qualify(tables.EXPORT_JOBS),
                )
            ],
            "slaProfiles": [
                {
                    "id": row["id"],
                    "code": row["code"],
                    "name": row["name"],
                    "description": row.get("description") or "",
                    "active": bool(row.get("active", 0)),
                    "reviewDays": row.get("review_days") or 0,
                    "submissionDays": row.get("submission_days") or 0,
                }
                for row in sla_rows
            ],
            "availableRoles": list(ROLE_NAMES),
            "availableNotificationTriggers": list(NOTIFICATION_TRIGGERS),
            "availableNotificationChannels": list(NOTIFICATION_CHANNELS),
        }

    def create_config_value(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        now = utc_now_iso()
        config_type = str(payload.get("config_type", "")).strip()
        display_value = str(payload.get("display_value") or payload.get("value") or "").strip()
        record = {
            "id": payload.get("id") or f"cfg-{config_type}-{uuid4().hex[:8]}",
            "config_type": config_type,
            "value_key": str(payload.get("value_key") or display_value).strip(),
            "display_value": display_value,
            "start_date": payload.get("start_date") or _date_only(now),
            "end_date": payload.get("end_date"),
            "created_by": actor.actor_name,
            "created_at": now,
            "is_active": 1,
        }
        self._insert(tables.CONFIG_VALUES, record, user_token=actor.user_token)
        self._create_audit_event("config_value", record["id"], "CREATE", actor, changes=record)
        return record

    def end_config_value(self, config_value_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        existing = self._fetch_one_sql(
            "shared/select_existing_id.sql",
            [config_value_id],
            user_token=actor.user_token,
            table=self.qualify(tables.CONFIG_VALUES),
        )
        if not existing:
            return None

        end_date = payload.get("end_date") or _date_only(utc_now_iso())
        update_record = {
            "id": config_value_id,
            "end_date": end_date,
            "is_active": 1,
        }
        self._update(tables.CONFIG_VALUES, update_record, user_token=actor.user_token)
        self._create_audit_event(
            "config_value",
            config_value_id,
            "DEACTIVATE",
            actor,
            changes={"end_date": end_date},
        )
        return update_record

    def create_holiday(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        now = utc_now_iso()
        record = {
            "id": payload.get("id") or f"holiday-{uuid4().hex[:8]}",
            "calendar_code": payload.get("calendar_code", ""),
            "market_state": payload.get("market_state", ""),
            "name": payload.get("name", ""),
            "holiday_date": payload.get("holiday_date") or _date_only(now),
            "is_recurring": 1 if payload.get("is_recurring") else 0,
            "is_active": 1,
            "created_at": now,
            "updated_at": now,
        }
        self._insert(tables.HOLIDAYS, record, user_token=actor.user_token)
        self._create_audit_event("holiday", record["id"], "CREATE", actor, changes=record)
        return record

    def create_role_scope(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        now = utc_now_iso()
        record = {
            "id": payload.get("id") or f"role-{uuid4().hex[:8]}",
            "principal": payload.get("principal", ""),
            "role": payload.get("role", ""),
            "lob": payload.get("lob") or None,
            "state": payload.get("state") or None,
            "submission_state": payload.get("submission_state") or None,
            "is_active": 1,
            "created_at": now,
            "updated_at": now,
        }
        self._insert(tables.ROLE_SCOPES, record, user_token=actor.user_token)
        self._create_audit_event("role_scope", record["id"], "CREATE", actor, changes=record)
        return record

    def create_notification_rule(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        now = utc_now_iso()
        code = str(payload.get("code", "")).strip()
        record = {
            "id": payload.get("id") or f"rule-{uuid4().hex[:8]}",
            "code": code,
            "name": payload.get("name") or code.replace("_", " ").title(),
            "trigger_event": payload.get("trigger_event") or payload.get("trigger") or "",
            "channel": payload.get("channel") or "EMAIL",
            "recipients": payload.get("recipients") or "",
            "enabled": 1 if payload.get("enabled", True) else 0,
            "is_active": 1,
            "created_at": now,
            "updated_at": now,
        }
        self._insert(tables.NOTIFICATION_RULES, record, user_token=actor.user_token)
        self._create_audit_event("notification_rule", record["id"], "CREATE", actor, changes=record)
        return record

    def create_notification_event(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        now = utc_now_iso()
        record = {
            "id": payload.get("id") or f"notif-{uuid4().hex[:10]}",
            "trigger_event": payload.get("trigger_event", ""),
            "channel": payload.get("channel", "EMAIL"),
            "recipients": payload.get("recipients", ""),
            "subject": payload.get("subject", ""),
            "body": payload.get("body", ""),
            "status": payload.get("status", "QUEUED"),
            "attempts": int(payload.get("attempts") or 0),
            "related_entity_type": payload.get("related_entity_type", "submission_instance"),
            "related_entity_id": payload.get("related_entity_id", ""),
            "error_message": payload.get("error_message") or "",
            "created_at": payload.get("created_at") or now,
            "updated_at": now,
            "sent_at": payload.get("sent_at"),
            "created_by": payload.get("created_by") or actor.actor_name,
            "is_active": 1,
        }
        self._upsert(tables.NOTIFICATION_EVENTS, record, user_token=actor.user_token)
        return record

    def update_notification_event(self, event_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        existing = self._fetch_one_sql(
            "config/select_notification_event_by_id.sql",
            [event_id],
            user_token=actor.user_token,
            table=self.qualify(tables.NOTIFICATION_EVENTS),
        )
        if not existing:
            return None

        record = {
            **existing,
            **payload,
            "id": event_id,
            "updated_at": utc_now_iso(),
        }
        self._update(tables.NOTIFICATION_EVENTS, record, user_token=actor.user_token)
        return record

    def create_sla_profile(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        now = utc_now_iso()
        record = {
            "id": payload.get("id") or f"sla-{uuid4().hex[:8]}",
            "code": payload.get("code", ""),
            "name": payload.get("name", ""),
            "description": payload.get("description") or "",
            "review_days": int(payload.get("review_days") or 0),
            "submission_days": int(payload.get("submission_days") or 0),
            "active": 1 if payload.get("active", True) else 0,
            "created_at": now,
            "updated_at": now,
        }
        self._insert(tables.SLA_PROFILES, record, user_token=actor.user_token)
        self._create_audit_event("sla_profile", record["id"], "CREATE", actor, changes=record)
        return record

    def list_audit_log(
        self,
        filters: dict[str, Any] | None = None,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any]:
        filters = filters or {}
        rows = self._fetch_all_sql(
            "audit/select_all_audit_log.sql",
            user_token=user_token,
            table=self.qualify(tables.AUDIT_LOG),
        )
        logs = []
        for row in rows:
            if filters.get("entity_type") and filters["entity_type"] not in row["entity_type"]:
                continue
            if filters.get("actor_id") and filters["actor_id"] not in row["actor_id"]:
                continue
            logs.append(
                {
                    "timestamp": row["created_at"],
                    "entity": f"{row['entity_type']}:{row['entity_id']}",
                    "action": row["action"],
                    "actor": f"{row['actor_name']} ({row['actor_role']})",
                    "reason": row.get("reason") or "",
                    "comments": row.get("comments") or "",
                }
            )
        return {"events": logs}

    def get_audit_stats(self, *, user_token: str | None = None) -> dict[str, Any]:
        rows = self._fetch_all_sql(
            "audit/select_all_audit_log.sql",
            user_token=user_token,
            table=self.qualify(tables.AUDIT_LOG),
        )
        by_action: dict[str, int] = {}
        by_entity: dict[str, int] = {}
        by_user: dict[str, int] = {}
        for row in rows:
            by_action[row["action"]] = by_action.get(row["action"], 0) + 1
            by_entity[row["entity_type"]] = by_entity.get(row["entity_type"], 0) + 1
            by_user[row["actor_name"]] = by_user.get(row["actor_name"], 0) + 1
        return {
            "byAction": [{"action": key, "count": value} for key, value in sorted(by_action.items())],
            "byEntity": [{"entity_type": key, "count": value} for key, value in sorted(by_entity.items())],
            "byUser": [{"name": key, "count": value} for key, value in sorted(by_user.items())],
        }

    def list_approval_history(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        approvals = self._fetch_all_sql(
            "submissions/select_active_submission_approvals_history.sql",
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_APPROVALS),
        )
        submissions = {
            row["id"]: row
            for row in self._fetch_all_sql(
                "submissions/select_submission_instance_lookup.sql",
                user_token=user_token,
                table=self.qualify(tables.SUBMISSION_INSTANCES),
            )
        }
        history = []
        for approval in approvals:
            submission = submissions.get(approval["submission_id"], {})
            history.append(
                {
                    "id": approval["id"],
                    "submission_id": approval["submission_id"],
                    "report_name": submission.get("report_name", ""),
                    "step_name": approval["step_name"],
                    "approver_name": approval["approver_name"],
                    "approver_role": approval["approver_role"],
                    "approval_status": approval["status"],
                    "comments": approval.get("comments") or "",
                    "approved_at": approval.get("approved_at"),
                    "created_at": submission.get("created_at"),
                }
            )
        return history

    def get_analytics_summary(self, *, user_token: str | None = None) -> dict[str, Any]:
        submissions = self.list_submissions(user_token=user_token)
        completed = [item for item in submissions if item["status"] == "Completed"]
        approvals = self._fetch_all_sql(
            "submissions/select_active_submission_approvals.sql",
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_APPROVALS),
        )
        export_jobs = self._fetch_all_sql(
            "analytics/select_active_export_jobs.sql",
            user_token=user_token,
            table=self.qualify(tables.EXPORT_JOBS),
        )
        active_tasks = self._fetch_all_sql(
            "submissions/select_active_submission_tasks.sql",
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_TASKS),
        )

        return {
            "operational": [
                {"label": "Upcoming Due", "value": len([item for item in submissions if item["risk_level"] == "NORMAL" and item["status"] != "Completed"] )},
                {"label": "Overdue", "value": len([item for item in submissions if item["risk_level"] == "OVERDUE"] )},
                {"label": "Total Open", "value": len([item for item in submissions if item["status"] != "Completed"] )},
            ],
            "compliance": [
                {"label": "On-Time", "value": len([item for item in completed if item["days_until_due"] >= 0])},
                {"label": "Late", "value": len([item for item in completed if item["days_until_due"] < 0])},
                {"label": "Rejections", "value": len([item for item in approvals if item["status"] == "Rejected"] )},
                {"label": "Resubmissions", "value": 0},
                {"label": "Sanctions Total", "value": 0},
            ],
            "risk": [
                {"label": "Overdue Submissions", "value": len([item for item in submissions if item["risk_level"] == "OVERDUE"] )},
                {"label": "Overdue Tasks", "value": len([item for item in active_tasks if item["status"] not in {"COMPLETED", "CANCELLED"} and item["due_date"] < _date_only(utc_now_iso())])},
                {"label": "Failed Decisions", "value": len([item for item in approvals if item["status"] == "Rejected"] )},
                {"label": "Open Sanctions", "value": 0},
            ],
            "exportJobs": [
                {
                    "id": job["id"],
                    "requestedAt": job["requested_at"],
                    "type": job["job_type"],
                    "format": job["format"],
                    "status": job["status"],
                    "runs": job["runs"],
                    "requestedBy": job["requested_by"],
                    "downloadUrl": job.get("download_url"),
                }
                for job in export_jobs
            ],
        }

    def create_export_job(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        record = {
            "id": payload.get("id") or f"exp-{uuid4().hex[:10]}",
            "requested_at": payload.get("requested_at") or utc_now_iso(),
            "job_type": payload.get("job_type", ""),
            "format": payload.get("format", "csv"),
            "status": payload.get("status", "QUEUED"),
            "runs": int(payload.get("runs") or 0),
            "requested_by": payload.get("requested_by") or actor.actor_name,
            "requested_by_actor_email": payload.get("requested_by_actor_email") or actor.actor_email,
            "download_url": payload.get("download_url"),
            "is_active": 1,
        }
        self._insert(tables.EXPORT_JOBS, record, user_token=actor.user_token)
        self._create_audit_event("export_job", record["id"], "CREATE", actor, changes=record)
        return record

    def archive_export_job(self, export_job_id: str, actor: ActorContext) -> dict[str, Any] | None:
        existing = self._fetch_one_sql(
            "analytics/select_export_job_by_id.sql",
            [export_job_id],
            user_token=actor.user_token,
            table=self.qualify(tables.EXPORT_JOBS),
        )
        if not existing:
            return None

        record = {
            **existing,
            "id": export_job_id,
            "status": "ARCHIVED",
            "is_active": 0,
        }
        self._update(tables.EXPORT_JOBS, record, user_token=actor.user_token)
        self._create_audit_event("export_job", export_job_id, "ARCHIVE", actor)
        return record

    def update_export_job(self, export_job_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        existing = self._fetch_one_sql(
            "analytics/select_export_job_by_id.sql",
            [export_job_id],
            user_token=actor.user_token,
            table=self.qualify(tables.EXPORT_JOBS),
        )
        if not existing:
            return None
        record = {
            **existing,
            **payload,
            "id": export_job_id,
        }
        self._update(tables.EXPORT_JOBS, record, user_token=actor.user_token)
        return record

    def get_export_job(
        self,
        export_job_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return self._fetch_one_sql(
            "analytics/select_export_job_by_id.sql",
            [export_job_id],
            user_token=user_token,
            table=self.qualify(tables.EXPORT_JOBS),
        )

    def save_export_artifact(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        record = {
            "id": payload.get("id") or f"exp-art-{uuid4().hex[:10]}",
            "export_job_id": payload.get("export_job_id", ""),
            "file_name": payload.get("file_name", "export.csv"),
            "mime_type": payload.get("mime_type", "text/csv;charset=utf-8"),
            "content_text": payload.get("content_text", ""),
            "created_at": payload.get("created_at") or utc_now_iso(),
            "is_active": 1,
        }
        self._insert(tables.EXPORT_ARTIFACTS, record, user_token=actor.user_token)
        return record

    def get_export_artifact(
        self,
        export_job_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        rows = self._fetch_all_sql(
            "analytics/select_export_artifact_by_job.sql",
            [export_job_id],
            user_token=user_token,
            table=self.qualify(tables.EXPORT_ARTIFACTS),
        )
        return rows[0] if rows else None

    def list_email_templates(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        rows = self._fetch_all_sql(
            "email/select_active_email_templates.sql",
            user_token=user_token,
            table=self.qualify(tables.EMAIL_TEMPLATES),
        )
        for row in rows:
            row["blocks_json"] = self._parse_json(row.get("blocks_json"), [])
        return rows

    def save_email_template(self, template_id: str | None, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        now = utc_now_iso()
        current_id = template_id or payload.get("id") or f"TMPL-{uuid4().hex[:8].upper()}"
        existing = self._fetch_one_sql(
            "email/select_email_template_by_id.sql",
            [current_id],
            user_token=actor.user_token,
            table=self.qualify(tables.EMAIL_TEMPLATES),
        )
        record = {
            "id": current_id,
            "name": payload.get("name", "Untitled Template"),
            "subject": payload.get("subject", "Approval Required"),
            "logo_url": payload.get("logoUrl") or payload.get("logo_url") or "",
            "brand_color": payload.get("brandColor") or payload.get("brand_color") or "#2d8b5f",
            "blocks_json": payload.get("blocks") or payload.get("blocks_json") or [],
            "is_default": int(payload.get("isDefault") or payload.get("is_default") or 0),
            "created_by": existing.get("created_by") if existing else actor.actor_name,
            "created_at": existing.get("created_at") if existing else now,
            "updated_at": now,
            "is_active": 1,
        }
        self._upsert(tables.EMAIL_TEMPLATES, record, user_token=actor.user_token)
        if record["is_default"]:
            self.set_default_email_template(current_id, actor)
        self._create_audit_event("email_template", current_id, "UPDATE" if existing else "CREATE", actor, changes=payload)
        return self._fetch_one_sql(
            "email/select_email_template_by_id.sql",
            [current_id],
            user_token=actor.user_token,
            table=self.qualify(tables.EMAIL_TEMPLATES),
        ) or record

    def set_default_email_template(self, template_id: str, actor: ActorContext) -> None:
        for template in self.list_email_templates(user_token=actor.user_token):
            template["is_default"] = 1 if template["id"] == template_id else 0
            self._update(tables.EMAIL_TEMPLATES, template, user_token=actor.user_token)

    def deactivate_email_template(self, template_id: str, actor: ActorContext) -> bool:
        existing = self._fetch_one_sql(
            "email/select_email_template_by_id.sql",
            [template_id],
            user_token=actor.user_token,
            table=self.qualify(tables.EMAIL_TEMPLATES),
        )
        if not existing:
            return False
        if int(existing.get("is_default", 0)) == 1:
            raise ValueError("Default email template cannot be deleted")

        self._update(
            tables.EMAIL_TEMPLATES,
            {
                "id": template_id,
                "is_active": 0,
                "updated_at": utc_now_iso(),
            },
            user_token=actor.user_token,
        )
        self._create_audit_event("email_template", template_id, "DEACTIVATE", actor)
        return True
