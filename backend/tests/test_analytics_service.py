"""
Breadcrumbs: backend > tests > analytics service
Purpose: Verify analytics report generation counts rejected approvals from native assignment rows after the approval runtime cutover.
Public contract: Covers focused analytics-service orchestration behavior that changed with the native approval runtime migration.
"""
from __future__ import annotations

from unittest import TestCase
from unittest.mock import Mock, patch


# Section: analytics service tests

from backend.app.lib.auth import ActorContext
from backend.app.services.analytics_service import AnalyticsService


def _actor() -> ActorContext:
    return ActorContext(
        actor_id="manager@example.com",
        actor_name="Manager User",
        actor_email="manager@example.com",
        actor_role="MANAGER",
        user_token="token-123",
        auth_mode="user",
        access_granted=True,
    )


class AnalyticsServiceTests(TestCase):
    def test_get_report_data_uses_native_assignment_rejection_count(self) -> None:
        repository = Mock()
        repository.list_active_submission_approval_assignments.return_value = [
            {"status": "DENIED"},
            {"status": "APPROVED"},
            {"status": "DENIED"},
        ]
        service = AnalyticsService(repository, Mock(), Mock())

        with patch.object(service, "_authorized_decorated_submissions", return_value=[]), patch(
            "backend.app.services.analytics_service.build_report_data",
            return_value={"rows": []},
        ) as build_report_data_mock:
            payload = service.get_report_data(_actor(), {})

        self.assertEqual(payload, {"rows": []})
        self.assertEqual(build_report_data_mock.call_args.args[3], 2)
        repository.list_active_submission_approval_assignments.assert_called_once()
