"""
Breadcrumbs: backend > tests > access review demo seed
Purpose: Verify the explicit access-review demo seed enables the reviewer and populates reviewable pending access requests.
Public contract: Covers the operator-only seed helpers used for Databricks admin access review testing.
"""
from __future__ import annotations

from unittest import TestCase

from backend.app.ops.access_review_demo_seed import (
    build_pending_access_request_records,
    build_workspace_admin_role_assignment_record,
    seed_access_review_demo,
)
from backend.app.sql import table_names as tables


class _FakeRepository:
    def __init__(self) -> None:
        self.upserts: list[tuple[str, dict[str, object]]] = []

    def list_missing_tables(self, expected_tables):
        return []

    def _upsert(self, table_name: str, record: dict[str, object], user_token=None) -> None:
        self.upserts.append((table_name, record))

    def list_user_agreement_rows(self, *, user_token=None):
        return [
            {
                "id": "agreement-security",
                "version": "1.0",
                "requires_acceptance": 1,
            },
            {
                "id": "agreement-optional",
                "version": "1.0",
                "requires_acceptance": 0,
            },
        ]


class AccessReviewDemoSeedTests(TestCase):
    def test_seed_access_review_demo_enables_admin_and_populates_pending_requests(self) -> None:
        repository = _FakeRepository()

        summary = seed_access_review_demo(
            repository,
            workspace_user_email="pliekhus@outlook.com",
            workspace_user_name="Pat Liekhus",
        )

        self.assertEqual(summary.admin_email, "pliekhus@outlook.com")
        self.assertEqual(
            summary.admin_role_assignment_id,
            "assignment-admin-review-pliekhus-outlook-com",
        )
        self.assertEqual(summary.accepted_agreement_ids, ("agreement-security",))
        self.assertEqual(
            summary.pending_request_ids,
            tuple(record["id"] for record in build_pending_access_request_records()),
        )

        upserted_tables = [table_name for table_name, _ in repository.upserts]
        self.assertIn(tables.USERS, upserted_tables)
        self.assertIn(tables.ROLE_ASSIGNMENTS, upserted_tables)
        self.assertIn(tables.ACCESS_REQUESTS, upserted_tables)
        self.assertIn(tables.USER_AGREEMENT_ACCEPTANCE, upserted_tables)

    def test_workspace_admin_role_assignment_targets_real_workspace_email(self) -> None:
        record = build_workspace_admin_role_assignment_record("pliekhus@outlook.com")

        self.assertEqual(record["assignment_type"], "USER")
        self.assertEqual(record["principal_identifier"], "pliekhus@outlook.com")
        self.assertEqual(record["role_name"], "ADMIN")
