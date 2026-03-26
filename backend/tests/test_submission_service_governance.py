"""
Breadcrumbs: backend > tests > submission service governance
Purpose: Verify typed submission-governance validation and deadline scanning outside the full service runtime.
Public contract: Covers external-event sequencing and overdue attestation/corrective-action scanning.
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import Mock

from backend.app.domain.constants import (
    ATTESTATION_STATUS_PENDING,
    EXTERNAL_EVENT_BUSINESS_RETURNED,
    EXTERNAL_EVENT_SUBMITTED,
    EXTERNAL_EVENT_TECHNICAL_ACCEPTED,
)
from backend.app.lib.auth import ActorContext
from backend.app.services.submission_service_governance import (
    _validate_external_event_stage,
    run_governance_scan,
)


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


class SubmissionServiceGovernanceTests(TestCase):
    def test_validate_external_event_requires_submission_before_follow_on_events(self) -> None:
        with self.assertRaisesRegex(ValueError, "first external event"):
            _validate_external_event_stage([], EXTERNAL_EVENT_TECHNICAL_ACCEPTED)

        _validate_external_event_stage([], EXTERNAL_EVENT_SUBMITTED)

        with self.assertRaisesRegex(ValueError, "cannot be recorded before"):
            _validate_external_event_stage(
                [{"stage": "CLOSE"}],
                EXTERNAL_EVENT_BUSINESS_RETURNED,
            )

        _validate_external_event_stage(
            [{"stage": EXTERNAL_EVENT_SUBMITTED}],
            EXTERNAL_EVENT_BUSINESS_RETURNED,
        )

    def test_run_governance_scan_bypasses_overdue_attestations_and_flags_corrective_actions(self) -> None:
        overdue_timestamp = (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()
        repository = Mock()
        repository.list_active_submission_attestations.return_value = [
            {
                "id": "att-001",
                "submission_id": "sub-001",
                "attestation_type": "Plan Approval",
                "requested_from": "Manager User",
                "due_at": overdue_timestamp,
                "status": ATTESTATION_STATUS_PENDING,
                "comments": "",
            },
        ]
        repository.list_active_submission_corrective_actions.return_value = [
            {
                "id": "corr-001",
                "submission_id": "sub-001",
                "issue_source": "Business Return",
                "resubmission_due_date": overdue_timestamp[:10],
                "closed_at": None,
            },
        ]
        repository.get_submission_instance.return_value = {
            "submission_id": "SUB-001",
            "report_name": "Quarterly Filing",
        }
        notification_service = Mock()
        service = SimpleNamespace(
            repository=repository,
            notification_service=notification_service,
        )

        summary = run_governance_scan(service, _actor())

        self.assertEqual(summary["scanned_attestations"], 1)
        self.assertEqual(summary["bypassed_attestations"], 1)
        self.assertEqual(summary["scanned_corrective_actions"], 1)
        self.assertEqual(summary["overdue_corrective_actions"], 1)
        repository.update_submission_attestation.assert_called_once()
        self.assertEqual(notification_service.queue_events.call_count, 2)
