"""
Breadcrumbs: backend > tests > analytics helpers
Purpose: Verify the extracted analytics helper modules preserve report filtering and payload behavior.
Public contract: Covers analytics helper functions used by the analytics service after the monolith split.
"""
from __future__ import annotations

from datetime import date, timedelta
from unittest import TestCase

from backend.app.domain.constants import (
    SUBMISSION_ACTION_RESUBMISSION_CREATED,
    WORKFLOW_RETURNED_BY_STATE,
)
from backend.app.lib.auth import ActorContext
from backend.app.services.analytics_report_payloads import build_report_data
from backend.app.services.analytics_submission_filters import (
    decorate_submission,
    filter_option_source,
    filter_submissions,
)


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


def _submission(
    submission_id: str,
    *,
    payor: str,
    regulatory_body: str,
    due_date: date,
    days_until_due: int,
    status: str = "Open",
    risk_level: str = "NORMAL",
    workflow_state: str = "ANALYST_PRODUCTION",
    submitted_date: str | None = None,
) -> dict[str, object]:
    return {
        "id": submission_id,
        "submission_id": submission_id,
        "report_id": f"RPT-{submission_id}",
        "report_name": f"Report {submission_id}",
        "payor": payor,
        "state": "MN",
        "lob": "Individual",
        "regulatory_body": regulatory_body,
        "workflow_state": workflow_state,
        "period_end": due_date.isoformat(),
        "due_to_state": due_date.isoformat(),
        "submitted_date": submitted_date,
        "risk_level": risk_level,
        "days_until_due": days_until_due,
        "status": status,
    }


# Section: analytics helper tests

class AnalyticsHelperTests(TestCase):
    def test_decorate_submission_marks_returned_lifecycle(self) -> None:
        decorated = decorate_submission(
            _submission(
                "SUB-001",
                payor="Medicaid",
                regulatory_body="SEC",
                due_date=date.today(),
                days_until_due=2,
                workflow_state=WORKFLOW_RETURNED_BY_STATE,
            ),
            [{"action_type": SUBMISSION_ACTION_RESUBMISSION_CREATED}],
        )

        self.assertEqual(decorated.status_category, "Returned / Reopened")
        self.assertTrue(decorated.lifecycle_flagged)
        self.assertEqual(decorated.lifecycle_flag_reason, "Returned by State")

    def test_build_report_data_uses_filtered_submissions_and_recent_filter_options(self) -> None:
        today = date.today()
        current = decorate_submission(
            _submission(
                "SUB-100",
                payor="Medicaid",
                regulatory_body="SEC",
                due_date=today,
                days_until_due=20,
            ),
            [],
        )
        completed = decorate_submission(
            _submission(
                "SUB-200",
                payor="Medicare",
                regulatory_body="FINRA",
                due_date=today - timedelta(days=10),
                days_until_due=-10,
                status="Completed",
                risk_level="COMPLETED",
                submitted_date=(today - timedelta(days=11)).isoformat(),
            ),
            [],
        )
        stale = decorate_submission(
            _submission(
                "SUB-300",
                payor="Exchange",
                regulatory_body="CFTC",
                due_date=today - timedelta(days=400),
                days_until_due=-400,
                status="Completed",
                risk_level="COMPLETED",
                submitted_date=(today - timedelta(days=401)).isoformat(),
            ),
            [],
        )
        decorated = [current, completed, stale]
        filters = {
            "dateRange": "last-6-months",
            "payor": ["Medicaid"],
            "regulatoryBody": ["SEC"],
            "status": ["Open"],
        }

        payload = build_report_data(
            {
                "actor_name": _actor().actor_name,
                "actor_role": _actor().actor_role,
                "actor_email": _actor().actor_email,
                "auth_mode": _actor().auth_mode,
            },
            filter_option_source(decorated, filters),
            filter_submissions(decorated, filters),
            2,
        )

        self.assertEqual(payload["filterOptions"]["payors"], ["Medicaid", "Medicare"])
        self.assertEqual(payload["filterOptions"]["regulatoryBodies"], ["FINRA", "SEC"])
        self.assertEqual(payload["reports"]["submissionStatus"][2]["value"], 1)
        self.assertEqual(payload["reports"]["compliance"][2]["value"], 2)
        self.assertEqual(payload["rows"], [payload["rows"][0]])
        self.assertEqual(payload["rows"][0]["submission_id"], "SUB-100")
        self.assertEqual(payload["rows"][0]["status"], "Open")
