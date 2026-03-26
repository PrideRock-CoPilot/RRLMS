"""
Breadcrumbs: backend > tests > dev seed ui volume payloads
Purpose: Verify the explicit UI-volume seed payload produces the expected large-list counts and deep-detail anchors.
Public contract: Covers the pure payload builder used by the operator-only UI-volume seed command.
"""
from __future__ import annotations

from collections import Counter
from unittest import TestCase

from backend.app.services.dev_seed_ui_volume_payloads import (
    UI_VOLUME_DEEP_ADHOC_REQUEST_ID,
    UI_VOLUME_DEEP_REPORT_CHANGE_REQUEST_ID,
    UI_VOLUME_DEEP_REPORT_ID,
    UI_VOLUME_DEEP_SUBMISSION_ID,
    UiVolumeSeedOptions,
    build_ui_volume_seed_payload,
)


class UiVolumeSeedPayloadTests(TestCase):
    def test_build_ui_volume_seed_payload_covers_major_lists_and_detail_lists(self) -> None:
        payload = build_ui_volume_seed_payload(
            options=UiVolumeSeedOptions(list_count=5, detail_count=4)
        )

        self.assertEqual(len(payload["report_definitions"]), 5)
        self.assertEqual(len(payload["submission_instances"]), 5)
        self.assertEqual(len(payload["adhoc_requests"]), 5)
        self.assertEqual(len(payload["report_change_requests"]), 5)
        self.assertEqual(len(payload["access_requests"]), 10)
        self.assertEqual(len(payload["email_templates"]), 5)
        self.assertEqual(len(payload["export_jobs"]), 5)
        self.assertEqual(len(payload["audit_log"]), 5)
        self.assertEqual(len(payload["correspondence"]), 8)

        config_counts = Counter(
            record["config_type"] for record in payload["config_values"]
        )
        self.assertEqual(config_counts["requestSource"], 5)
        self.assertEqual(config_counts["requestOriginChannel"], 5)
        self.assertEqual(config_counts["attestationType"], 5)
        self.assertEqual(config_counts["evidenceType"], 5)
        self.assertEqual(config_counts["evidenceStorageProvider"], 5)
        self.assertEqual(config_counts["approvalOverrideRole"], 5)

        self.assertIn(
            UI_VOLUME_DEEP_REPORT_ID,
            {record["id"] for record in payload["report_definitions"]},
        )
        self.assertIn(
            UI_VOLUME_DEEP_SUBMISSION_ID,
            {record["id"] for record in payload["submission_instances"]},
        )
        self.assertIn(
            UI_VOLUME_DEEP_ADHOC_REQUEST_ID,
            {record["id"] for record in payload["adhoc_requests"]},
        )
        self.assertIn(
            UI_VOLUME_DEEP_REPORT_CHANGE_REQUEST_ID,
            {record["id"] for record in payload["report_change_requests"]},
        )

    def test_deep_records_expand_nested_editor_and_submission_lists(self) -> None:
        payload = build_ui_volume_seed_payload(
            options=UiVolumeSeedOptions(list_count=3, detail_count=6)
        )

        deep_layouts = [
            record
            for record in payload["report_layout_templates"]
            if record["report_id"] == UI_VOLUME_DEEP_REPORT_ID
        ]
        deep_queries = [
            record
            for record in payload["report_sql_queries"]
            if record["report_id"] == UI_VOLUME_DEEP_REPORT_ID
        ]
        deep_notes = [
            record
            for record in payload["report_notes"]
            if record["report_id"] == UI_VOLUME_DEEP_REPORT_ID
        ]
        deep_submission_tasks = [
            record
            for record in payload["submission_tasks"]
            if record["submission_id"] == UI_VOLUME_DEEP_SUBMISSION_ID
        ]
        deep_attestations = [
            record
            for record in payload["submission_attestations"]
            if record["submission_id"] == UI_VOLUME_DEEP_SUBMISSION_ID
        ]
        deep_events = [
            record
            for record in payload["submission_external_events"]
            if record["submission_id"] == UI_VOLUME_DEEP_SUBMISSION_ID
        ]

        self.assertEqual(len(deep_layouts), 6)
        self.assertEqual(len(deep_queries), 6)
        self.assertEqual(len(deep_notes), 6)
        self.assertEqual(len(deep_submission_tasks), 6)
        self.assertEqual(len(deep_attestations), 6)
        self.assertEqual(len(deep_events), 6)

    def test_notification_event_related_ids_follow_the_requested_seed_size(self) -> None:
        payload = build_ui_volume_seed_payload(
            options=UiVolumeSeedOptions(list_count=5, detail_count=3)
        )

        valid_adhoc_ids = {f"adhoc-vol-{index:03d}" for index in range(1, 6)}
        valid_report_change_ids = {f"rcr-vol-{index:03d}" for index in range(1, 6)}
        valid_submission_ids = {f"SUB-VOL-{index:03d}" for index in range(1, 6)}

        for record in payload["notification_events"]:
            related_type = record["related_entity_type"]
            related_id = record["related_entity_id"]
            if related_type == "adhoc_request":
                self.assertIn(related_id, valid_adhoc_ids)
            elif related_type == "report_change_request":
                self.assertIn(related_id, valid_report_change_ids)
            else:
                self.assertIn(related_id, valid_submission_ids)
