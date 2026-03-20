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
