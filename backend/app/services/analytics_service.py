# Breadcrumbs: backend > app > services > analytics service
# Purpose: Coordinate analytics repository access, authorization checks, and export persistence using focused analytics helper modules.
# Public contract: Exports AnalyticsService for analytics summaries, report payloads, export creation, and export downloads.
from __future__ import annotations

from base64 import b64decode, b64encode
from typing import Any

from ..domain.constants import NOTIFICATION_TRIGGER_EXPORT_READY, ROLE_MANAGER
from ..lib.auth import ActorContext
from ..lib.tabular_exports import build_tabular_export
from ..repositories.base import utc_now_iso
from ..repositories.rrlms_repository import RrlmsRepository
from .analytics_export_rows import metric_export_rows, submission_export_rows
from .analytics_models import DecoratedSubmission
from .analytics_report_payloads import build_report_data
from .analytics_submission_filters import (
    decorate_submission,
    filter_option_source,
    filter_submissions,
    group_actions_by_submission,
)
from .authorization_service import AuthorizationService
from .notification_service import NotificationService


SUMMARY_EXPORT_TYPES = {"operational", "compliance", "risk"}


# Section: analytics service orchestration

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
        return {"auth": self._auth_summary(actor), **summary}

    def get_report_data(self, actor: ActorContext, filters: dict[str, Any]) -> dict[str, Any]:
        all_decorated = self._authorized_decorated_submissions(actor)
        return build_report_data(
            self._auth_summary(actor),
            filter_option_source(all_decorated, filters),
            filter_submissions(all_decorated, filters),
            self._rejected_approval_count(actor),
        )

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

    def _authorized_decorated_submissions(self, actor: ActorContext) -> list[DecoratedSubmission]:
        actions_by_submission = group_actions_by_submission(
            self.repository.list_active_submission_actions(user_token=actor.user_token),
        )
        return [
            decorate_submission(item, actions_by_submission.get(str(item.get("id")), []))
            for item in self.repository.list_submissions(user_token=actor.user_token)
            if self.authorization_service.can_access_submission(
                actor,
                item,
                minimum_role=ROLE_MANAGER,
            )
        ]

    def _rejected_approval_count(self, actor: ActorContext) -> int:
        assignments = self.repository.list_active_submission_approval_assignments(
            user_token=actor.user_token,
        )
        return len(
            [
                row
                for row in assignments
                if str(row.get("status") or "").strip().upper() == "DENIED"
            ]
        )

    def _build_export_file(
        self,
        actor: ActorContext,
        report_type: str,
        export_format: str,
        payload: dict[str, Any],
    ):
        if report_type in SUMMARY_EXPORT_TYPES:
            headers, rows = metric_export_rows(self.get_summary(actor).get(report_type, []))
        else:
            headers, rows = submission_export_rows(
                self.get_report_data(actor, payload).get("rows", []),
            )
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
            encoded = content_text[len(self._ARTIFACT_BASE64_PREFIX) :]
            return b64decode(encoded)
        return content_text.encode("utf-8")

    @staticmethod
    def _auth_summary(actor: ActorContext) -> dict[str, Any]:
        return {
            "actor_name": actor.actor_name,
            "actor_role": actor.actor_role,
            "actor_email": actor.actor_email,
            "auth_mode": actor.auth_mode,
        }
