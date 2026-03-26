# Breadcrumbs: backend > app > services > request service
# Purpose: Own the request-intake workflow behavior for ad hoc requests, report change requests, and correspondence.
# Public contract: Exports RequestService used by the backend service facade and request API routes.
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from ..domain.constants import (
    ADHOC_REQUEST_STATUSES,
    ADHOC_REQUEST_TYPES,
    NOTIFICATION_TRIGGER_REQUEST_DUE_SOON,
    NOTIFICATION_TRIGGER_REQUEST_OVERDUE,
    REPORT_CHANGE_KINDS,
    REPORT_CHANGE_STATUSES,
    REQUEST_PARENT_TYPE_ADHOC,
    REQUEST_PARENT_TYPE_REPORT_CHANGE,
)
from ..lib.auth import ActorContext
from .notification_service import NotificationService


class RequestService:
    def __init__(self, repository, notification_service: NotificationService):
        self.repository = repository
        self.notification_service = notification_service

    def get_form_config(self, actor: ActorContext) -> dict[str, Any]:
        return {
            "dropdowns": {
                "requestSource": _map_dropdown_values(
                    self.repository.list_config_value_rows(
                        "requestSource",
                        user_token=actor.user_token,
                    )
                ),
                "requestOriginChannel": _map_dropdown_values(
                    self.repository.list_config_value_rows(
                        "requestOriginChannel",
                        user_token=actor.user_token,
                    )
                ),
                "attestationType": _map_dropdown_values(
                    self.repository.list_config_value_rows(
                        "attestationType",
                        user_token=actor.user_token,
                    )
                ),
                "evidenceType": _map_dropdown_values(
                    self.repository.list_config_value_rows(
                        "evidenceType",
                        user_token=actor.user_token,
                    )
                ),
                "evidenceStorageProvider": _map_dropdown_values(
                    self.repository.list_config_value_rows(
                        "evidenceStorageProvider",
                        user_token=actor.user_token,
                    )
                ),
            },
            "reports": [
                {
                    "id": report["id"],
                    "report_name": report["report_name"],
                    "report_id": report.get("report_id") or report["id"],
                    "state": report.get("state") or "",
                    "regulatory_body": report.get("regulatory_body") or "",
                }
                for report in self.repository.list_reports(user_token=actor.user_token)
                if int(report.get("is_active") or 0) == 1
            ],
            "adHocRequestTypes": list(ADHOC_REQUEST_TYPES),
            "adHocRequestStatuses": list(ADHOC_REQUEST_STATUSES),
            "reportChangeKinds": list(REPORT_CHANGE_KINDS),
            "reportChangeStatuses": list(REPORT_CHANGE_STATUSES),
        }

    def list_adhoc_requests(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.repository.list_adhoc_requests(user_token=actor.user_token)

    def get_adhoc_request_detail(
        self,
        request_id: str,
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        request_record = self.repository.get_adhoc_request(request_id, user_token=actor.user_token)
        if request_record is None:
            return None
        return {
            "request": request_record,
            "correspondence": self.repository.list_request_correspondence(
                REQUEST_PARENT_TYPE_ADHOC,
                request_id,
                user_token=actor.user_token,
            ),
        }

    def create_adhoc_request(
        self,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any]:
        request_record = self.repository.create_adhoc_request(payload, actor)
        return {
            "request": request_record,
            "correspondence": [],
        }

    def apply_adhoc_request_action(
        self,
        request_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        request_record = self.repository.apply_adhoc_request_action(request_id, payload, actor)
        if request_record is None:
            return None
        return self.get_adhoc_request_detail(request_id, actor)

    def add_adhoc_request_correspondence(
        self,
        request_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        if self.repository.get_adhoc_request(request_id, user_token=actor.user_token) is None:
            return None
        self.repository.add_request_correspondence(
            REQUEST_PARENT_TYPE_ADHOC,
            request_id,
            payload,
            actor,
        )
        return self.get_adhoc_request_detail(request_id, actor)

    def list_report_change_requests(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.repository.list_report_change_requests(user_token=actor.user_token)

    def get_report_change_request_detail(
        self,
        request_id: str,
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        request_record = self.repository.get_report_change_request(
            request_id,
            user_token=actor.user_token,
        )
        if request_record is None:
            return None
        return {
            "request": request_record,
            "correspondence": self.repository.list_request_correspondence(
                REQUEST_PARENT_TYPE_REPORT_CHANGE,
                request_id,
                user_token=actor.user_token,
            ),
        }

    def create_report_change_request(
        self,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any]:
        request_record = self.repository.create_report_change_request(payload, actor)
        return {
            "request": request_record,
            "correspondence": [],
        }

    def apply_report_change_request_action(
        self,
        request_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        request_record = self.repository.apply_report_change_request_action(
            request_id,
            payload,
            actor,
        )
        if request_record is None:
            return None
        return self.get_report_change_request_detail(request_id, actor)

    def add_report_change_request_correspondence(
        self,
        request_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        if self.repository.get_report_change_request(request_id, user_token=actor.user_token) is None:
            return None
        self.repository.add_request_correspondence(
            REQUEST_PARENT_TYPE_REPORT_CHANGE,
            request_id,
            payload,
            actor,
        )
        return self.get_report_change_request_detail(request_id, actor)

    def run_deadline_scan(self, actor: ActorContext) -> dict[str, int]:
        due_soon = 0
        overdue = 0
        all_requests = [
            ("adhoc_request", record)
            for record in self.repository.list_adhoc_requests(user_token=actor.user_token)
        ] + [
            ("report_change_request", record)
            for record in self.repository.list_report_change_requests(user_token=actor.user_token)
        ]
        for entity_type, record in all_requests:
            due_date = _parse_iso_date(record.get("due_date"))
            if due_date is None:
                continue
            days_open = (due_date.date() - datetime.now(timezone.utc).date()).days
            trigger_event = None
            if days_open < 0:
                trigger_event = NOTIFICATION_TRIGGER_REQUEST_OVERDUE
                overdue += 1
            elif days_open <= 2:
                trigger_event = NOTIFICATION_TRIGGER_REQUEST_DUE_SOON
                due_soon += 1
            if trigger_event:
                self.notification_service.queue_events(
                    trigger_event=trigger_event,
                    entity_type=entity_type,
                    entity_id=record["id"],
                    actor=actor,
                    context={
                        "business_id": record.get("business_id"),
                        "status": record.get("status"),
                        "due_date": record.get("due_date"),
                        "requester_name": record.get("requester_name"),
                        "report_name": record.get("related_report_name")
                        or record.get("target_report_name")
                        or record.get("business_id"),
                    },
                )
        return {
            "scanned_requests": len(all_requests),
            "due_soon_requests": due_soon,
            "overdue_requests": overdue,
        }


def _map_dropdown_values(rows: list[dict[str, Any]]) -> list[dict[str, str]]:
    return [
        {
            "id": str(row.get("id") or ""),
            "value": str(row.get("display_value") or ""),
        }
        for row in rows
    ]


def _parse_iso_date(value: Any) -> datetime | None:
    if value in (None, ""):
        return None
    text = str(value)
    try:
        return datetime.fromisoformat(text.replace("Z", "+00:00"))
    except ValueError:
        try:
            return datetime.fromisoformat(f"{text}T00:00:00+00:00")
        except ValueError:
            return None


__all__ = ["RequestService"]
