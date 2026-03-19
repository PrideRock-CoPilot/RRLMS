from __future__ import annotations

from base64 import b64decode, b64encode
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from typing import Any

from ..domain.constants import (
    NOTIFICATION_TRIGGER_EXPORT_READY,
    ROLE_MANAGER,
    SUBMISSION_ACTION_RESUBMISSION_CREATED,
    SUBMISSION_ACTION_RETURNED_BY_STATE,
    WORKFLOW_RETURNED_BY_STATE,
)
from ..lib.auth import ActorContext
from ..lib.tabular_exports import build_tabular_export
from ..repositories.base import utc_now_iso
from ..repositories.rrlms_repository import RrlmsRepository
from ..sql import table_names as tables
from .authorization_service import AuthorizationService
from .notification_service import NotificationService


@dataclass(frozen=True)
class DecoratedSubmission:
    raw: dict[str, Any]
    status_category: str
    on_time: bool
    month_label: str
    lifecycle_flagged: bool
    lifecycle_flag_reason: str


class AnalyticsService:
    _ARTIFACT_BASE64_PREFIX = "base64:"

    def __init__(
        self,
        repository: RrlmsRepository,
        authorization_service: AuthorizationService,
        notification_service: NotificationService,
    ):
        self.repository = repository
        self.authorization_service = authorization_service
        self.notification_service = notification_service

    def get_summary(self, actor: ActorContext) -> dict[str, Any]:
        summary = self.repository.get_analytics_summary(user_token=actor.user_token)
        return {
            "auth": self._auth_summary(actor),
            **summary,
        }

    def get_report_data(self, actor: ActorContext, filters: dict[str, Any]) -> dict[str, Any]:
        filter_option_source = self._filter_option_source(actor, filters)
        decorated = self._filtered_submissions(actor, filters)
        submissions = [item.raw for item in decorated]

        filter_options = {
            "dateRanges": [
                {"value": "last-month", "label": "Last Month"},
                {"value": "last-3-months", "label": "Last 3 Months"},
                {"value": "last-6-months", "label": "Last 6 Months"},
                {"value": "last-year", "label": "Last Year"},
                {"value": "ytd", "label": "Year to Date"},
                {"value": "custom", "label": "Custom Range"},
            ],
            "payors": sorted({item.raw["payor"] for item in filter_option_source}),
            "states": sorted({item.raw["state"] for item in filter_option_source}),
            "lobs": sorted({item.raw["lob"] for item in filter_option_source}),
            "statuses": ["Upcoming Due", "Overdue", "Returned / Reopened", "Open", "Completed"],
            "regulatoryBodies": sorted({item.raw["regulatory_body"] for item in filter_option_source}),
        }

        completed = [item for item in decorated if item.status_category == "Completed"]
        monthly_trend = self._monthly_trend(decorated)
        regulatory_bodies = self._regulatory_body_data(decorated)

        return {
            "auth": self._auth_summary(actor),
            "filterOptions": filter_options,
            "reports": {
                "submissionStatus": [
                    {
                        "id": "upcoming",
                        "name": "Upcoming Due",
                        "value": len([item for item in decorated if item.status_category == "Upcoming Due"]),
                        "color": "#fbbf24",
                        "textClass": "text-amber-400",
                    },
                    {
                        "id": "overdue",
                        "name": "Overdue",
                        "value": len([item for item in decorated if item.status_category == "Overdue"]),
                        "color": "#ef4444",
                        "textClass": "text-red-500",
                    },
                    {
                        "id": "open",
                        "name": "Total Open",
                        "value": len([item for item in decorated if item.status_category == "Open"]),
                        "color": "#3b82f6",
                        "textClass": "text-blue-500",
                    },
                    {
                        "id": "returned",
                        "name": "Returned / Reopened",
                        "value": len([item for item in decorated if item.status_category == "Returned / Reopened"]),
                        "color": "#f97316",
                        "textClass": "text-orange-500",
                    },
                    {
                        "id": "completed",
                        "name": "Completed",
                        "value": len(completed),
                        "color": "#10b981",
                        "textClass": "text-green-500",
                    },
                ],
                "compliance": [
                    {
                        "id": "ontime",
                        "name": "On-Time",
                        "value": len([item for item in completed if item.on_time]),
                    },
                    {
                        "id": "late",
                        "name": "Late",
                        "value": len([item for item in completed if not item.on_time]),
                    },
                    {
                        "id": "rejections",
                        "name": "Rejections",
                        "value": len(
                            [
                                row
                                for row in self.repository._fetch_all_sql(
                                    "submissions/select_active_submission_approvals.sql",
                                    user_token=actor.user_token,
                                    table=self.repository.qualify(tables.SUBMISSION_APPROVALS),
                                )
                                if row["status"] == "Rejected"
                            ]
                        ),
                    },
                    {
                        "id": "resubmissions",
                        "name": "Resubmissions",
                        "value": len(
                            [
                                action
                                for submission in submissions
                                for action in (
                                    self.repository.get_submission_detail(
                                        submission["id"],
                                        user_token=actor.user_token,
                                    ) or {}
                                ).get("actions", [])
                                if action.get("action_type") == SUBMISSION_ACTION_RESUBMISSION_CREATED
                            ]
                        ),
                    },
                    {
                        "id": "returned-reopened",
                        "name": "Returned / Reopened",
                        "value": len([item for item in decorated if item.lifecycle_flagged]),
                    },
                ],
                "monthlyTrend": monthly_trend,
                "riskMetrics": [
                    {
                        "id": "overdue-sub",
                        "category": "Overdue Submissions",
                        "count": len([item for item in decorated if item.raw["risk_level"] == "OVERDUE"]),
                    },
                    {
                        "id": "at-risk-sub",
                        "category": "At-Risk Submissions",
                        "count": len([item for item in decorated if item.raw["risk_level"] == "AT_RISK"]),
                    },
                    {
                        "id": "open-sub",
                        "category": "Open Submissions",
                        "count": len([item for item in decorated if item.status_category == "Open"]),
                    },
                    {
                        "id": "flagged-lifecycle",
                        "category": "Flagged Lifecycle Items",
                        "count": len([item for item in decorated if item.lifecycle_flagged]),
                    },
                    {
                        "id": "completed-sub",
                        "category": "Completed Submissions",
                        "count": len(completed),
                    },
                ],
                "regulatoryBodies": regulatory_bodies,
            },
            "rows": [self._export_row(item) for item in decorated],
        }

    def create_export(self, actor: ActorContext, payload: dict[str, Any]) -> dict[str, Any]:
        self.authorization_service.ensure_export_access(actor)

        report_type = str(payload.get("report_type") or "submission-status")
        export_format = str(payload.get("format") or "csv").lower()
        export_file = self._build_export_file(actor, report_type, export_format, payload)

        job = self.repository.create_export_job(
            {
                "job_type": report_type,
                "format": export_format,
                "status": "QUEUED",
                "runs": 1,
                "requested_by": actor.actor_name,
                "requested_by_actor_email": actor.actor_email,
            },
            actor,
        )
        self.repository.save_export_artifact(
            {
                "export_job_id": job["id"],
                "file_name": export_file.file_name,
                "mime_type": export_file.media_type,
                "content_text": self._encode_artifact_content(export_file.content),
                "created_at": utc_now_iso(),
            },
            actor,
        )
        updated = self.repository.update_export_job(
            job["id"],
            {
                "status": "READY",
                "download_url": f"/api/analytics/exports/{job['id']}/download",
            },
            actor,
        ) or job

        self.notification_service.queue_events(
            trigger_event=NOTIFICATION_TRIGGER_EXPORT_READY,
            entity_type="export_job",
            entity_id=job["id"],
            actor=actor,
            context={
                "report_name": report_type,
                "submission_id": job["id"],
                "requested_by": actor.actor_name,
            },
        )

        return {
            "message": "Export job created successfully",
            "job": {
                "id": updated["id"],
                "requestedAt": updated["requested_at"],
                "type": updated["job_type"],
                "format": updated["format"],
                "status": updated["status"],
                "runs": updated["runs"],
                "requestedBy": updated["requested_by"],
                "downloadUrl": updated.get("download_url"),
            },
        }

    def get_export_download(self, export_job_id: str, actor: ActorContext) -> dict[str, Any] | None:
        job = self.repository.get_export_job(export_job_id, user_token=actor.user_token)
        artifact = self.repository.get_export_artifact(export_job_id, user_token=actor.user_token)
        if not job or not artifact:
            return None
        self.authorization_service.ensure_export_download_access(actor, job)
        return {
            "job": job,
            "artifact": artifact,
            "content": self._decode_artifact_content(str(artifact.get("content_text") or "")),
        }

    def _filtered_submissions(self, actor: ActorContext, filters: dict[str, Any]) -> list[DecoratedSubmission]:
        actions_by_submission = self._actions_by_submission(actor)
        submissions = [
            self._decorate_submission(item, actions_by_submission.get(str(item.get("id")), []))
            for item in self.repository.list_submissions(user_token=actor.user_token)
            if self.authorization_service.can_access_submission(
                actor,
                item,
                minimum_role=ROLE_MANAGER,
            )
        ]
        return [
            item
            for item in submissions
            if self._matches_filters(item, filters)
        ]

    def _filter_option_source(self, actor: ActorContext, filters: dict[str, Any]) -> list[DecoratedSubmission]:
        date_range = str(filters.get("date_range") or filters.get("dateRange") or "last-6-months")
        actions_by_submission = self._actions_by_submission(actor)
        submissions = [
            self._decorate_submission(item, actions_by_submission.get(str(item.get("id")), []))
            for item in self.repository.list_submissions(user_token=actor.user_token)
            if self.authorization_service.can_access_submission(
                actor,
                item,
                minimum_role=ROLE_MANAGER,
            )
        ]
        return [
            item
            for item in submissions
            if self._within_date_range(item, date_range)
        ]

    def _matches_filters(self, submission: DecoratedSubmission, filters: dict[str, Any]) -> bool:
        date_range = str(filters.get("date_range") or filters.get("dateRange") or "last-6-months")
        if not self._within_date_range(submission, date_range):
            return False

        for key, row_key in (
            ("payor", "payor"),
            ("state", "state"),
            ("lob", "lob"),
            ("regulatory_body", "regulatory_body"),
        ):
            expected = filters.get(key) or filters.get(self._camel_name(key)) or []
            if expected and submission.raw[row_key] not in expected:
                return False

        statuses = filters.get("status") or []
        if statuses and submission.status_category not in statuses:
            return False
        return True

    def _decorate_submission(
        self,
        submission: dict[str, Any],
        actions: list[dict[str, Any]],
    ) -> DecoratedSubmission:
        due_date = self._parse_date(submission.get("due_to_state"))
        submitted_date = self._parse_date(submission.get("submitted_date"))
        baseline = self._parse_date(submission.get("period_end")) or due_date
        lifecycle_flagged = any(
            str(action.get("action_type") or "") in {
                SUBMISSION_ACTION_RETURNED_BY_STATE,
                SUBMISSION_ACTION_RESUBMISSION_CREATED,
            }
            for action in actions
        )
        lifecycle_flag_reason = ""
        if submission.get("workflow_state") == WORKFLOW_RETURNED_BY_STATE:
            lifecycle_flag_reason = "Returned by State"
        elif lifecycle_flagged:
            latest_flagged = next(
                (
                    action
                    for action in actions
                    if str(action.get("action_type") or "") in {
                        SUBMISSION_ACTION_RETURNED_BY_STATE,
                        SUBMISSION_ACTION_RESUBMISSION_CREATED,
                    }
                ),
                None,
            )
            if latest_flagged:
                lifecycle_flag_reason = str(latest_flagged.get("action_type") or "").replace("_", " ").title()
        status_category = self._status_category(submission, lifecycle_flagged)
        on_time = bool(submitted_date and due_date and submitted_date <= due_date)
        return DecoratedSubmission(
            raw=submission,
            status_category=status_category,
            on_time=on_time,
            month_label=baseline.strftime("%b") if baseline else "N/A",
            lifecycle_flagged=lifecycle_flagged,
            lifecycle_flag_reason=lifecycle_flag_reason,
        )

    @staticmethod
    def _status_category(submission: dict[str, Any], lifecycle_flagged: bool) -> str:
        if submission.get("status") in {"Completed", "Closed"} or submission.get("risk_level") == "COMPLETED":
            return "Completed"
        if submission.get("workflow_state") == WORKFLOW_RETURNED_BY_STATE:
            return "Returned / Reopened"
        if submission.get("risk_level") == "OVERDUE":
            return "Overdue"
        if int(submission.get("days_until_due") or 0) <= 14:
            return "Upcoming Due"
        if lifecycle_flagged:
            return "Returned / Reopened"
        return "Open"

    def _actions_by_submission(self, actor: ActorContext) -> dict[str, list[dict[str, Any]]]:
        grouped: dict[str, list[dict[str, Any]]] = {}
        for action in self.repository.list_active_submission_actions(user_token=actor.user_token):
            grouped.setdefault(str(action.get("submission_id") or ""), []).append(action)
        return grouped

    @staticmethod
    def _parse_date(value: Any) -> date | None:
        if not value:
            return None
        text = str(value)
        try:
            if "T" in text:
                return datetime.fromisoformat(text.replace("Z", "+00:00")).date()
            return date.fromisoformat(text)
        except ValueError:
            return None

    @staticmethod
    def _within_date_range(submission: DecoratedSubmission, date_range: str) -> bool:
        if date_range == "custom":
            return True
        target_date = AnalyticsService._parse_date(submission.raw.get("due_to_state")) or AnalyticsService._parse_date(submission.raw.get("period_end"))
        if not target_date:
            return True
        now = date.today()
        if date_range == "last-month":
            start = now - timedelta(days=31)
        elif date_range == "last-3-months":
            start = now - timedelta(days=93)
        elif date_range == "last-year":
            start = date(now.year - 1, now.month, max(1, min(now.day, 28)))
        elif date_range == "ytd":
            start = date(now.year, 1, 1)
        else:
            start = now - timedelta(days=186)
        return start <= target_date <= now

    @staticmethod
    def _camel_name(value: str) -> str:
        head, *tail = value.split("_")
        return head + "".join(token.title() for token in tail)

    @staticmethod
    def _auth_summary(actor: ActorContext) -> dict[str, Any]:
        return {
            "actor_name": actor.actor_name,
            "actor_role": actor.actor_role,
            "actor_email": actor.actor_email,
            "auth_mode": actor.auth_mode,
        }

    @staticmethod
    def _export_row(submission: DecoratedSubmission) -> dict[str, Any]:
        return {
            "submission_id": submission.raw.get("submission_id"),
            "report_id": submission.raw.get("report_id"),
            "report_name": submission.raw.get("report_name"),
            "payor": submission.raw.get("payor"),
            "state": submission.raw.get("state"),
            "lob": submission.raw.get("lob"),
            "regulatory_body": submission.raw.get("regulatory_body"),
            "workflow_state": submission.raw.get("workflow_state"),
            "status": submission.status_category,
            "lifecycle_flagged": "Yes" if submission.lifecycle_flagged else "No",
            "lifecycle_flag_reason": submission.lifecycle_flag_reason,
            "due_to_state": submission.raw.get("due_to_state"),
            "submitted_date": submission.raw.get("submitted_date") or "",
        }

    @staticmethod
    def _submission_export_rows(rows: list[dict[str, Any]]) -> tuple[list[str], list[list[object]]]:
        headers = [
            "Submission ID",
            "Report ID",
            "Report Name",
            "Payor",
            "State",
            "LOB",
            "Regulatory Body",
            "Workflow State",
            "Status",
            "Lifecycle Flagged",
            "Lifecycle Flag Reason",
            "Due to State",
            "Submitted Date",
        ]
        export_rows: list[list[object]] = []
        for row in rows:
            export_rows.append(
                [
                    row["submission_id"],
                    row["report_id"],
                    row["report_name"],
                    row["payor"],
                    row["state"],
                    row["lob"],
                    row["regulatory_body"],
                    row["workflow_state"],
                    row["status"],
                    row["lifecycle_flagged"],
                    row["lifecycle_flag_reason"],
                    row["due_to_state"],
                    row["submitted_date"],
                ]
            )
        return headers, export_rows

    @staticmethod
    def _metric_export_rows(rows: list[dict[str, Any]]) -> tuple[list[str], list[list[object]]]:
        return (
            ["Label", "Value"],
            [[row.get("label") or row.get("name"), row.get("value") or row.get("count")] for row in rows],
        )

    def _build_export_file(
        self,
        actor: ActorContext,
        report_type: str,
        export_format: str,
        payload: dict[str, Any],
    ):
        if report_type in {"operational", "compliance", "risk"}:
            summary = self.get_summary(actor)
            source_rows = summary.get(report_type, [])
            headers, rows = self._metric_export_rows(source_rows)
        else:
            source_rows = self.get_report_data(actor, payload).get("rows", [])
            headers, rows = self._submission_export_rows(source_rows)

        return build_tabular_export(
            file_stem=report_type.replace("_", "-").replace(" ", "-"),
            title=report_type.replace("-", " ").replace("_", " ").title(),
            headers=headers,
            rows=rows,
            export_format=export_format,
        )

    def _encode_artifact_content(self, content: bytes) -> str:
        return f"{self._ARTIFACT_BASE64_PREFIX}{b64encode(content).decode('ascii')}"

    def _decode_artifact_content(self, content_text: str) -> bytes:
        if content_text.startswith(self._ARTIFACT_BASE64_PREFIX):
            encoded = content_text[len(self._ARTIFACT_BASE64_PREFIX):]
            return b64decode(encoded)
        return content_text.encode("utf-8")

    @staticmethod
    def _monthly_trend(decorated: list[DecoratedSubmission]) -> list[dict[str, Any]]:
        months = []
        pointer = date.today().replace(day=1)
        for _ in range(6):
            months.append(pointer.strftime("%b"))
            pointer = (pointer - timedelta(days=1)).replace(day=1)
        months.reverse()

        results: list[dict[str, Any]] = []
        for month in months:
            month_submissions = [item for item in decorated if item.month_label == month]
            results.append(
                {
                    "id": month.lower(),
                    "month": month,
                    "submitted": len(month_submissions),
                    "onTime": len([item for item in month_submissions if item.on_time]),
                    "late": len([item for item in month_submissions if item.status_category == "Completed" and not item.on_time]),
                }
            )
        return results

    @staticmethod
    def _regulatory_body_data(decorated: list[DecoratedSubmission]) -> list[dict[str, Any]]:
        palette = [
            ("#2d8b5f", "bg-[#2d8b5f]"),
            ("#3d9b6f", "bg-[#3d9b6f]"),
            ("#4dab7f", "bg-[#4dab7f]"),
            ("#5dbb8f", "bg-[#5dbb8f]"),
            ("#6dcb9f", "bg-[#6dcb9f]"),
            ("#7ddbb0", "bg-[#7ddbb0]"),
        ]
        bodies = sorted({item.raw["regulatory_body"] for item in decorated})
        return [
            {
                "id": body.lower(),
                "name": body,
                "submissions": len([item for item in decorated if item.raw["regulatory_body"] == body]),
                "color": palette[index % len(palette)][0],
                "badgeClass": palette[index % len(palette)][1],
            }
            for index, body in enumerate(bodies)
        ]
