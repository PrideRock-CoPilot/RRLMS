"""
Breadcrumbs: backend > tests > submission service start
Purpose: Verify submission kickoff stays on the lightweight runtime-definition path and returns a fast summary payload.
Public contract: Covers the focused submission-start orchestration that feeds the report-catalog create-submission flow.
"""
from __future__ import annotations

from datetime import date
from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import Mock, patch

from backend.app.lib.auth import ActorContext
from backend.app.services.submission_service_start import start_submission
from backend.app.services.submission_timeline import SubmissionSchedule


def _actor() -> ActorContext:
    return ActorContext(
        actor_id="analyst@example.com",
        actor_name="Analyst User",
        actor_email="analyst@example.com",
        actor_role="ANALYST",
        user_token="token-123",
        auth_mode="user",
        access_granted=True,
    )


class SubmissionServiceStartTests(TestCase):
    def test_start_submission_uses_runtime_definition_and_returns_bootstrap_summary(self) -> None:
        actor = _actor()
        runtime_definition = {
            "id": "RPT-003",
            "report_name": "Annual Compliance Review",
            "payor": "Exchange",
            "state": "CA",
            "lob": "Large Group",
            "regulatory_body": "CFTC",
            "frequency": "Annually",
            "due_day": 31,
            "sla_profile_id": "sla-003",
            "report_formats": ["PDF", "WORD"],
            "layout_version": "v4",
            "workflow_timeline": {"analyst_start_days": 10},
            "approval_path": [],
            "workflow_steps": [
                {
                    "step_order": 1,
                    "step_type": "TASK",
                    "step_name": "Prepare Filing Package",
                    "assignee_name": "Analyst User",
                    "auto_complete": False,
                },
                {
                    "step_order": 2,
                    "step_type": "APPROVAL",
                    "step_name": "Executive Approval",
                    "assignee_name": "Executive Reviewer",
                    "send_email": True,
                },
            ],
        }
        repository = Mock()
        repository.get_report_runtime_definition.return_value = runtime_definition
        repository._next_submission_id.return_value = "SUB-2026-011"
        repository.get_sla_profile.return_value = None
        repository.create_submission_bundle.return_value = {"submission": {"id": "SUB-2026-011"}}

        service = SimpleNamespace(
            repository=repository,
            authorization_service=Mock(),
            approval_runtime=Mock(),
            notification_service=Mock(),
        )

        schedule = SubmissionSchedule(
            due_to_state=date(2026, 3, 31),
            due_to_plan=date(2026, 3, 28),
            idd=date(2026, 3, 25),
            internal_data_ready=date(2026, 3, 20),
        )

        with patch(
            "backend.app.services.submission_service_start.build_submission_schedule",
            return_value=schedule,
        ), patch(
            "backend.app.services.submission_service_start.holiday_dates_for_state",
            return_value=set(),
        ), patch(
            "backend.app.services.submission_service_start.utc_today",
            return_value=date(2026, 3, 23),
        ), patch(
            "backend.app.services.submission_service_start.utc_now_iso",
            return_value="2026-03-23T14:00:00Z",
        ):
            result = start_submission(
                service,
                "RPT-003",
                {
                    "period_start": "2026-01-01",
                    "period_end": "2026-12-31",
                    "report_format": "PDF",
                    "submission_date": "2026-03-31",
                    "comments": "Kick off annual filing",
                },
                actor,
            )

        service.authorization_service.ensure_minimum_role.assert_called_once()
        repository.get_report_runtime_definition.assert_called_once_with(
            "RPT-003",
            user_token=actor.user_token,
        )
        repository.get_report.assert_not_called()
        repository.get_report_editor.assert_not_called()
        service.approval_runtime.instantiate_initial_groups.assert_called_once()
        service.notification_service.queue_events.assert_called_once()
        self.assertEqual(result["submission"]["id"], "SUB-2026-011")
        self.assertEqual(result["submission"]["report_name"], "Annual Compliance Review")
        self.assertEqual(result["bootstrap"]["task_count"], 1)
        self.assertEqual(result["bootstrap"]["approval_step_count"], 1)
        self.assertEqual(result["bootstrap"]["email_step_count"], 1)
        self.assertEqual(
            result["bootstrap"]["workflow_step_names"],
            ["Prepare Filing Package", "Executive Approval"],
        )
