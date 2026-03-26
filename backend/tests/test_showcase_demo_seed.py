"""
Breadcrumbs: backend > tests > showcase demo seed
Purpose: Verify the explicit showcase demo seed builds stable help-walkthrough anchors and keeps the dataset dummy-only.
Public contract: Covers the operator-only showcase seed helpers used by Help Center walkthroughs and narrated demos.
"""
from __future__ import annotations

from dataclasses import dataclass
from unittest import TestCase

from backend.app.ops.showcase_demo_seed import (
    SHOWCASE_ADHOC_REQUEST_ID,
    SHOWCASE_REPORT_CHANGE_REQUEST_ID,
    SHOWCASE_REPORT_ID,
    SHOWCASE_SUBMISSION_ID,
    build_showcase_seed_payload,
    seed_showcase_demo,
)
from backend.app.sql import table_names as tables


@dataclass
class _FakeSettings:
    local_dev_user_email: str = "demo.admin@rrlms.local"
    local_dev_user_name: str = "Demo Admin"


class _FakeRepository:
    def __init__(self) -> None:
        self.settings = _FakeSettings()
        self.inserted_by_table: dict[str, list[dict[str, object]]] = {}
        self.upserted_by_table: dict[str, list[dict[str, object]]] = {}

    def list_missing_tables(self, expected_tables):
        return []

    def _fetch_all_sql(self, _sql_path: str, **kwargs):
        table_name = str(kwargs.get("table") or "")
        existing = self.inserted_by_table.get(table_name, [])
        return [{"id": record["id"]} for record in existing]

    def qualify(self, table_name: str) -> str:
        return table_name

    def _insert(self, table_name: str, record: dict[str, object], user_token=None) -> None:
        self.inserted_by_table.setdefault(table_name, []).append(record)

    def _upsert(self, table_name: str, record: dict[str, object], user_token=None) -> None:
        bucket = self.upserted_by_table.setdefault(table_name, [])
        bucket[:] = [existing for existing in bucket if existing.get("id") != record.get("id")]
        bucket.append(record)

    def list_user_agreement_rows(self, *, user_token=None):
        return [
            {
                "id": "agreement-security",
                "version": "1.0",
                "requires_acceptance": 1,
            }
        ]


class ShowcaseDemoSeedTests(TestCase):
    def test_build_showcase_seed_payload_uses_stable_ids_and_dummy_domains(self) -> None:
        payload = build_showcase_seed_payload()

        self.assertEqual(len(payload["adhoc_requests"]), 1)
        self.assertEqual(len(payload["report_change_requests"]), 1)
        self.assertEqual(len(payload["correspondence"]), 4)
        self.assertEqual(payload["adhoc_requests"][0]["id"], SHOWCASE_ADHOC_REQUEST_ID)
        self.assertEqual(
            payload["report_change_requests"][0]["id"],
            SHOWCASE_REPORT_CHANGE_REQUEST_ID,
        )

        emails: list[str] = []
        for request_record in payload["adhoc_requests"] + payload["report_change_requests"]:
            for key, value in request_record.items():
                if "email" in key and isinstance(value, str) and value:
                    emails.append(value)
        for correspondence_record in payload["correspondence"]:
            participants = correspondence_record.get("participants_json") or []
            emails.extend(value for value in participants if isinstance(value, str))

        for email in emails:
            self.assertTrue(
                email.endswith("@rrlms.local") or email.endswith("@regulator.example.invalid"),
                f"Unexpected non-dummy email found in showcase seed: {email}",
            )

    def test_seed_showcase_demo_applies_overlay_and_access_review_without_runtime_side_effects(self) -> None:
        repository = _FakeRepository()

        summary = seed_showcase_demo(
            repository,
            include_base_seed=False,
            include_access_review=True,
            apply_runtime_backfill=False,
        )

        self.assertEqual(summary.report_id, SHOWCASE_REPORT_ID)
        self.assertEqual(summary.submission_id, SHOWCASE_SUBMISSION_ID)
        self.assertEqual(summary.adhoc_request_id, SHOWCASE_ADHOC_REQUEST_ID)
        self.assertEqual(
            summary.report_change_request_id,
            SHOWCASE_REPORT_CHANGE_REQUEST_ID,
        )
        self.assertIn("access-demo-evelyn-rivera", summary.pending_access_request_ids)
        self.assertEqual(summary.accepted_agreement_ids, ("agreement-security",))
        self.assertFalse(summary.base_seed_applied)

        self.assertIn(tables.ADHOC_REQUESTS, repository.inserted_by_table)
        self.assertIn(tables.REPORT_CHANGE_REQUESTS, repository.inserted_by_table)
        self.assertIn(tables.CORRESPONDENCE, repository.inserted_by_table)
        self.assertIn(tables.ACCESS_REQUESTS, repository.upserted_by_table)
        self.assertEqual(summary.overlay_counts["adhoc_requests"], 1)
        self.assertEqual(summary.overlay_counts["report_change_requests"], 1)
        self.assertEqual(summary.overlay_counts["correspondence"], 4)
