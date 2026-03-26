"""
Breadcrumbs: backend > tests > submission service sla
Purpose: Verify SLA scans use native approval assignments when queuing overdue approval notifications.
Public contract: Covers the focused SLA helper used by the submission service facade for operational scans.
"""
from __future__ import annotations

from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import Mock

from backend.app.lib.auth import ActorContext
from backend.app.services.submission_service_sla import run_sla_scan


# Section: sla fixtures

def _actor() -> ActorContext:
    return ActorContext(
        actor_id="ops@example.com",
        actor_name="Ops User",
        actor_email="ops@example.com",
        actor_role="ADMIN",
        user_token="token-123",
        auth_mode="user",
        access_granted=True,
    )


class SubmissionServiceSlaTests(TestCase):
    def test_run_sla_scan_queues_overdue_approval_events_for_native_assignments(self) -> None:
        notification_service = Mock()
        notification_service.queue_events.return_value = [{"id": "evt-001"}]
        repository = Mock()

        service = SimpleNamespace(
            list_submissions=Mock(return_value=[{"id": "sub-001"}]),
            get_submission_detail=Mock(
                return_value={
                    "submission": {
                        "id": "sub-001",
                        "report_name": "Quarterly Filing",
                        "submission_id": "SUB-001",
                        "current_step_name": "Manager Approval",
                        "current_owner_name": "Sarah Johnson",
                        "due_to_state": "2026-04-01",
                        "submission_sla_status": "NORMAL",
                    },
                    "approval_assignments": [
                        {
                            "id": "asg-001",
                            "workflow_step_name": "Manager Approval",
                            "assignee_name": "Sarah Johnson",
                            "status": "ACTIVE",
                            "due_at": "2026-03-20",
                            "sla_status": "OVERDUE",
                        }
                    ],
                    "tasks": [],
                }
            ),
            notification_service=notification_service,
            repository=repository,
        )

        result = run_sla_scan(service, _actor())

        self.assertEqual(result["overdue_approvals"], 1)
        self.assertEqual(result["queued_events"], 1)
        self.assertEqual(
            notification_service.queue_events.call_args.kwargs["entity_type"],
            "approval_assignment",
        )
        self.assertEqual(
            notification_service.queue_events.call_args.kwargs["entity_id"],
            "asg-001",
        )
        repository._create_audit_event.assert_called_once()
