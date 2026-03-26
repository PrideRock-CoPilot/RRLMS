"""
Breadcrumbs: backend > tests > submission enrichment
Purpose: Verify submission enrichment derives runtime status, ownership, alerts, and pending inbox rows from native approval groups and assignments.
Public contract: Covers pure enrichment helpers used by submission detail, dashboard, queue, and approval inbox reads.
"""
from __future__ import annotations

from datetime import date, timedelta
from unittest import TestCase

from backend.app.domain.constants import (
    APPROVAL_ASSIGNMENT_ACTIVE,
    APPROVAL_ASSIGNMENT_CLARIFICATION_REQUESTED,
    APPROVAL_ASSIGNMENT_PENDING,
    APPROVAL_GROUP_ACTIVE,
    APPROVAL_GROUP_CLARIFICATION_REQUESTED,
    NOTIFICATION_TRIGGER_APPROVAL_OVERDUE,
    ROLE_ANALYST,
)
from backend.app.services.submission_enrichment import (
    build_alert_counts_by_submission,
    build_pending_approval_items,
    enrich_submission_parts,
)


# Section: enrichment fixtures

def _submission() -> dict[str, object]:
    due_to_state = (date.today() + timedelta(days=10)).isoformat()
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
        "due_to_state": due_to_state,
        "due_to_plan": due_to_state,
        "status": "Open",
    }


class SubmissionEnrichmentTests(TestCase):
    def test_enrich_submission_parts_uses_current_native_assignment_for_owner_and_pending_count(self) -> None:
        detail_submission, task_records, group_records, assignment_records = enrich_submission_parts(
            submission=_submission(),
            tasks=[],
            approval_groups=[
                {
                    "id": "grp-001",
                    "submission_id": "sub-001",
                    "workflow_step_order": 2,
                    "workflow_step_name": "Manager Approval",
                    "approval_mode": "SEQUENTIAL",
                    "status": APPROVAL_GROUP_ACTIVE,
                }
            ],
            approval_assignments=[
                {
                    "id": "asg-001",
                    "group_id": "grp-001",
                    "submission_id": "sub-001",
                    "workflow_step_order": 2,
                    "workflow_step_name": "Manager Approval",
                    "assignment_order": 1,
                    "assignee_name": "Sarah Johnson",
                    "assignee_role": "MANAGER",
                    "status": APPROVAL_ASSIGNMENT_ACTIVE,
                    "due_at": (date.today() + timedelta(days=2)).isoformat(),
                },
                {
                    "id": "asg-002",
                    "group_id": "grp-001",
                    "submission_id": "sub-001",
                    "workflow_step_order": 2,
                    "workflow_step_name": "Manager Approval",
                    "assignment_order": 2,
                    "assignee_name": "Backup Manager",
                    "assignee_role": "MANAGER",
                    "status": APPROVAL_ASSIGNMENT_PENDING,
                    "due_at": (date.today() + timedelta(days=3)).isoformat(),
                },
            ],
            actions=[],
            alert_count=2,
        )

        del task_records
        del group_records

        self.assertEqual(detail_submission["current_owner_name"], "Sarah Johnson")
        self.assertEqual(detail_submission["current_owner_role"], "MANAGER")
        self.assertEqual(detail_submission["current_step_name"], "Manager Approval")
        self.assertEqual(detail_submission["pending_approval_count"], 2)
        self.assertEqual(detail_submission["alert_count"], 2)
        self.assertTrue(assignment_records[0]["is_current_step"])

    def test_enrich_submission_parts_routes_clarification_back_to_analyst(self) -> None:
        detail_submission, _, group_records, assignment_records = enrich_submission_parts(
            submission=_submission(),
            tasks=[],
            approval_groups=[
                {
                    "id": "grp-001",
                    "submission_id": "sub-001",
                    "workflow_step_order": 2,
                    "workflow_step_name": "Manager Approval",
                    "approval_mode": "SEQUENTIAL",
                    "status": APPROVAL_GROUP_CLARIFICATION_REQUESTED,
                }
            ],
            approval_assignments=[
                {
                    "id": "asg-001",
                    "group_id": "grp-001",
                    "submission_id": "sub-001",
                    "workflow_step_order": 2,
                    "workflow_step_name": "Manager Approval",
                    "assignment_order": 1,
                    "assignee_name": "Sarah Johnson",
                    "assignee_role": "MANAGER",
                    "status": APPROVAL_ASSIGNMENT_CLARIFICATION_REQUESTED,
                    "due_at": (date.today() + timedelta(days=2)).isoformat(),
                }
            ],
            actions=[],
            alert_count=0,
        )

        self.assertEqual(detail_submission["current_owner_name"], "Amy Analyst")
        self.assertEqual(detail_submission["current_owner_role"], ROLE_ANALYST)
        self.assertEqual(detail_submission["current_step_name"], "Clarification Requested")
        self.assertEqual(detail_submission["pending_approval_count"], 0)
        self.assertEqual(group_records[0]["status"], APPROVAL_GROUP_CLARIFICATION_REQUESTED)
        self.assertEqual(assignment_records[0]["sla_status"], "NORMAL")

    def test_build_pending_approval_items_uses_native_assignment_and_group_shape(self) -> None:
        items = build_pending_approval_items(
            packages=[
                {
                    "submission": {
                        **_submission(),
                        "submission_sla_status": "NORMAL",
                        "task_sla_status": "NORMAL",
                        "next_due_at": (date.today() + timedelta(days=2)).isoformat(),
                        "alert_count": 1,
                    },
                    "approval_groups": [
                        {
                            "id": "grp-001",
                            "approval_mode": "ANY",
                            "status": APPROVAL_GROUP_ACTIVE,
                        }
                    ],
                    "approval_assignments": [
                        {
                            "id": "asg-001",
                            "group_id": "grp-001",
                            "submission_id": "sub-001",
                            "workflow_step_order": 2,
                            "workflow_step_name": "Manager Approval",
                            "assignment_order": 1,
                            "assignee_name": "Sarah Johnson",
                            "assignee_role": "MANAGER",
                            "status": APPROVAL_ASSIGNMENT_ACTIVE,
                            "due_at": (date.today() + timedelta(days=2)).isoformat(),
                            "reminder_count": 1,
                            "review_link_token_id": "rlt-001",
                            "delegated_from_assignment_id": None,
                            "escalated_at": None,
                        }
                    ],
                }
            ],
            can_access_submission_approval=lambda submission, assignment: bool(submission and assignment),
        )

        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]["id"], "asg-001")
        self.assertEqual(items[0]["group_mode"], "ANY")
        self.assertEqual(items[0]["group_status"], APPROVAL_GROUP_ACTIVE)
        self.assertEqual(items[0]["review_link_status"], "ACTIVE")

    def test_build_alert_counts_by_submission_supports_native_assignment_events(self) -> None:
        counts = build_alert_counts_by_submission(
            submission_ids={"sub-001"},
            tasks_by_submission={},
            approval_assignments_by_submission={"sub-001": [{"id": "asg-001"}]},
            notification_events=[
                {
                    "trigger_event": NOTIFICATION_TRIGGER_APPROVAL_OVERDUE,
                    "related_entity_type": "approval_assignment",
                    "related_entity_id": "asg-001",
                }
            ],
        )

        self.assertEqual(counts, {"sub-001": 1})
