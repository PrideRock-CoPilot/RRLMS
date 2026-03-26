"""
Breadcrumbs: backend > tests > approval runtime resolution
Purpose: Verify native approval runtime resolution helpers cover reassignment and sequential activation behavior.
Public contract: Covers the pure approval-runtime resolution helpers used by the orchestration service.
"""
from __future__ import annotations

from unittest import TestCase

from backend.app.services.approval_runtime_resolution import (
    assignment_status_for_action,
    resolve_group_outcome,
)


# Section: approval runtime resolution tests

class ApprovalRuntimeResolutionTests(TestCase):
    def test_assignment_status_for_reassign_maps_to_reassigned(self) -> None:
        self.assertEqual(assignment_status_for_action("REASSIGN"), "REASSIGNED")

    def test_sequential_group_activates_next_pending_assignment_after_approval(self) -> None:
        outcome = resolve_group_outcome(
            group={"approval_mode": "SEQUENTIAL"},
            assignments=[
                {"status": "APPROVED"},
                {"status": "PENDING"},
            ],
        )

        self.assertEqual(outcome["group_status"], "ACTIVE")
        self.assertEqual(outcome["activate_indexes"], [1])

    def test_clarification_request_resolves_group_into_clarification_state(self) -> None:
        outcome = resolve_group_outcome(
            group={"approval_mode": "ALL"},
            assignments=[
                {"status": "CLARIFICATION_REQUESTED"},
                {"status": "PENDING"},
            ],
        )

        self.assertEqual(outcome["group_status"], "CLARIFICATION_REQUESTED")
        self.assertTrue(outcome["cancel_pending"])

    def test_any_group_denies_when_remaining_approvals_cannot_meet_threshold(self) -> None:
        outcome = resolve_group_outcome(
            group={"approval_mode": "ANY", "minimum_approvals": 2},
            assignments=[
                {"status": "DENIED"},
                {"status": "PENDING"},
            ],
        )

        self.assertEqual(outcome["group_status"], "DENIED")
        self.assertTrue(outcome["cancel_pending"])
