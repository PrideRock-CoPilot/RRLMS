"""
Breadcrumbs: backend > tests > approval runtime backfill helpers
Purpose: Verify legacy approval conversion helpers preserve the intended native runtime mapping during cutover.
Public contract: Covers report-definition and submission-approval helper functions used by the backfill script.
"""
from __future__ import annotations

from unittest import TestCase

from backend.app.services.approval_runtime_backfill_helpers import (
    matching_legacy_approval,
    native_state_from_legacy_approval,
    workflow_steps_from_approval_path,
)


# Section: approval runtime backfill helper tests

class ApprovalRuntimeBackfillHelperTests(TestCase):
    def test_workflow_steps_from_approval_path_builds_native_approval_steps(self) -> None:
        steps = workflow_steps_from_approval_path(
            [
                {
                    "step_order": 2,
                    "step_name": "Manager Review",
                    "approver_role": "MANAGER",
                    "approver_name": "Ava Manager",
                    "approver_email": "ava@example.com",
                    "is_required": True,
                    "send_email": True,
                    "email_template_id": "TMPL-123",
                }
            ]
        )

        self.assertEqual(len(steps), 1)
        self.assertEqual(steps[0]["step_type"], "APPROVAL")
        self.assertEqual(steps[0]["group_key"], "legacy-step-2")
        self.assertEqual(steps[0]["assignment_targets_json"][0]["name"], "Ava Manager")

    def test_matching_legacy_approval_prefers_step_order_then_name(self) -> None:
        approvals = [
            {"step_order": 3, "step_name": "Final Approval"},
            {"step_order": 7, "step_name": "Unexpected"},
        ]

        self.assertEqual(
            matching_legacy_approval(approvals, step_order=3, step_name="Ignored"),
            approvals[0],
        )
        self.assertEqual(
            matching_legacy_approval(approvals, step_order=1, step_name="Unexpected"),
            approvals[1],
        )

    def test_native_state_from_legacy_approval_maps_terminal_and_pending_states(self) -> None:
        approved = native_state_from_legacy_approval(
            {
                "step_order": 1,
                "status": "Approved",
                "approved_at": "2026-03-20T12:00:00Z",
                "comments": "Looks good",
            },
            current_pending_step_order=2,
        )
        current_pending = native_state_from_legacy_approval(
            {"step_order": 2, "status": "Pending"},
            current_pending_step_order=2,
        )
        future_pending = native_state_from_legacy_approval(
            {"step_order": 3, "status": "Pending"},
            current_pending_step_order=2,
        )

        self.assertEqual(approved["assignment_status"], "APPROVED")
        self.assertEqual(approved["resolved_action"], "APPROVE")
        self.assertEqual(current_pending["group_status"], "ACTIVE")
        self.assertEqual(future_pending["assignment_status"], "PENDING")
