"""
Breadcrumbs: backend > tests > submission service packages
Purpose: Verify submission package assembly uses native approval groups and assignments instead of legacy flattened approval rows.
Public contract: Covers package-building helpers shared by submission queue, dashboard, and approval inbox reads.
"""
from __future__ import annotations

from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import Mock

from backend.app.services.submission_service_packages import build_submission_packages


# Section: package assembly fixtures

def _submission() -> dict[str, object]:
    return {
        "id": "sub-001",
        "submission_id": "SUB-001",
        "report_id": "RPT-001",
        "report_name": "Quarterly Filing",
        "payor": "Medicaid",
        "state": "MN",
        "lob": "Commercial",
        "workflow_state": "BUSINESS_OWNER_REVIEW",
        "assigned_analyst": "Amy Analyst",
        "due_to_state": "2026-04-01",
        "due_to_plan": "2026-03-29",
        "status": "Open",
    }


class SubmissionServicePackageTests(TestCase):
    def test_build_submission_packages_reads_native_groups_and_assignments(self) -> None:
        repository = Mock()
        repository.list_active_submission_tasks.return_value = []
        repository.list_active_submission_approval_groups.return_value = [
            {
                "id": "grp-001",
                "submission_id": "sub-001",
                "workflow_step_order": 2,
                "workflow_step_name": "Manager Approval",
                "approval_mode": "SEQUENTIAL",
                "status": "ACTIVE",
            }
        ]
        repository.list_active_submission_approval_assignments.return_value = [
            {
                "id": "asg-001",
                "group_id": "grp-001",
                "submission_id": "sub-001",
                "workflow_step_order": 2,
                "workflow_step_name": "Manager Approval",
                "assignment_order": 1,
                "assignee_name": "Sarah Johnson",
                "assignee_role": "MANAGER",
                "status": "ACTIVE",
                "due_at": "2026-03-25",
            }
        ]
        repository.list_active_submission_actions.return_value = []
        repository.list_notification_events.return_value = []
        repository.list_active_submission_approval_backfill_rows = Mock()
        repository.list_submission_approval_backfill_rows = Mock()

        service = SimpleNamespace(repository=repository)
        packages = build_submission_packages(service, [_submission()], user_token="token-123")

        self.assertEqual(len(packages), 1)
        self.assertIn("approval_groups", packages[0])
        self.assertIn("approval_assignments", packages[0])
        self.assertNotIn("approval_steps", packages[0])
        self.assertEqual(packages[0]["submission"]["current_owner_name"], "Sarah Johnson")
        repository.list_active_submission_approval_assignments.assert_called_once()
        repository.list_active_submission_approval_backfill_rows.assert_not_called()
        repository.list_submission_approval_backfill_rows.assert_not_called()
        repository.get_report_editor.assert_not_called()
        repository.list_holiday_rows.assert_not_called()
