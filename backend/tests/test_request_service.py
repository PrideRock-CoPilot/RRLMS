"""
Breadcrumbs: backend > tests > request service
Purpose: Verify request-intake deadline scanning queues due-soon and overdue notifications without a live database.
Public contract: Covers focused RequestService behavior for the new ad hoc and report change workflow domain.
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import Mock

from backend.app.domain.constants import (
    NOTIFICATION_TRIGGER_REQUEST_DUE_SOON,
    NOTIFICATION_TRIGGER_REQUEST_OVERDUE,
)
from backend.app.lib.auth import ActorContext
from backend.app.services.request_service import RequestService


def _actor() -> ActorContext:
    return ActorContext(
        actor_id="system@rrlms.local",
        actor_name="RRLMS System",
        actor_email="system@rrlms.local",
        actor_role="ADMIN",
        user_token="token-123",
        auth_mode="service",
        access_granted=True,
    )


class RequestServiceTests(TestCase):
    def test_get_form_config_uses_report_id_fallback(self) -> None:
        repository = SimpleNamespace(
            list_config_value_rows=lambda config_type, *, user_token=None: [],
            list_reports=lambda *, user_token=None: [
                {
                    "id": "RPT-001",
                    "report_name": "Quarterly Financial Summary",
                    "state": "TX",
                    "regulatory_body": "FINRA",
                    "is_active": 1,
                },
            ],
        )
        service = RequestService(repository, Mock())

        config = service.get_form_config(_actor())

        self.assertEqual(
            config["reports"],
            [
                {
                    "id": "RPT-001",
                    "report_name": "Quarterly Financial Summary",
                    "report_id": "RPT-001",
                    "state": "TX",
                    "regulatory_body": "FINRA",
                },
            ],
        )

    def test_run_deadline_scan_queues_due_soon_and_overdue_events(self) -> None:
        today = datetime.now(timezone.utc).date()
        repository = SimpleNamespace(
            list_adhoc_requests=lambda *, user_token=None: [
                {
                    "id": "adhoc-due-soon",
                    "business_id": "ADHOC-2026-001",
                    "status": "NEW",
                    "due_date": (today + timedelta(days=1)).isoformat(),
                    "requester_name": "State Contact",
                    "related_report_name": "Quarterly Report",
                },
            ],
            list_report_change_requests=lambda *, user_token=None: [
                {
                    "id": "rcr-overdue",
                    "business_id": "RCR-2026-001",
                    "status": "UNDER_REVIEW",
                    "due_date": (today - timedelta(days=2)).isoformat(),
                    "requester_name": "Business User",
                    "target_report_name": "Annual Filing",
                },
                {
                    "id": "rcr-future",
                    "business_id": "RCR-2026-002",
                    "status": "NEW",
                    "due_date": (today + timedelta(days=7)).isoformat(),
                    "requester_name": "Business User",
                    "target_report_name": "Future Filing",
                },
            ],
        )
        notification_service = Mock()
        service = RequestService(repository, notification_service)

        summary = service.run_deadline_scan(_actor())

        self.assertEqual(summary["scanned_requests"], 3)
        self.assertEqual(summary["due_soon_requests"], 1)
        self.assertEqual(summary["overdue_requests"], 1)
        self.assertEqual(notification_service.queue_events.call_count, 2)

        trigger_events = [
            call.kwargs["trigger_event"] for call in notification_service.queue_events.call_args_list
        ]
        self.assertEqual(
            trigger_events,
            [
                NOTIFICATION_TRIGGER_REQUEST_DUE_SOON,
                NOTIFICATION_TRIGGER_REQUEST_OVERDUE,
            ],
        )
