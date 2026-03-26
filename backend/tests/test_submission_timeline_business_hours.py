"""
Breadcrumbs: backend > tests > submission timeline business hours
Purpose: Verify approval timing supports business-hour and holiday-aware deadlines.
Public contract: Covers the shared timeline helpers used by approval reminder and escalation logic.
"""
from __future__ import annotations

from datetime import date, datetime, timezone
from unittest import TestCase

from backend.app.services.submission_timeline import deadline_after, deadline_elapsed


class SubmissionTimelineBusinessHoursTests(TestCase):
    def test_deadline_after_skips_weekend_hours(self) -> None:
        start = datetime(2026, 3, 20, 12, 0, tzinfo=timezone.utc)

        result = deadline_after(
            start,
            amount=24,
            unit="BUSINESS_HOURS",
            holiday_dates=set(),
        )

        self.assertEqual(result, datetime(2026, 3, 23, 12, 0, tzinfo=timezone.utc))

    def test_deadline_after_skips_holiday_hours(self) -> None:
        start = datetime(2026, 3, 20, 12, 0, tzinfo=timezone.utc)

        result = deadline_after(
            start,
            amount=24,
            unit="BUSINESS_HOURS",
            holiday_dates={date(2026, 3, 23)},
        )

        self.assertEqual(result, datetime(2026, 3, 24, 12, 0, tzinfo=timezone.utc))

    def test_deadline_elapsed_uses_business_hours(self) -> None:
        self.assertFalse(
            deadline_elapsed(
                "2026-03-20T12:00:00Z",
                amount=24,
                unit="BUSINESS_HOURS",
                holiday_dates=set(),
                current_datetime=datetime(2026, 3, 23, 11, 0, tzinfo=timezone.utc),
            ),
        )
        self.assertTrue(
            deadline_elapsed(
                "2026-03-20T12:00:00Z",
                amount=24,
                unit="BUSINESS_HOURS",
                holiday_dates=set(),
                current_datetime=datetime(2026, 3, 23, 12, 0, tzinfo=timezone.utc),
            ),
        )
