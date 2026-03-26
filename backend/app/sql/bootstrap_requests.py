# Breadcrumbs: backend > app > sql > bootstrap requests
# Purpose: Build the request-domain DDL statements used during explicit runtime bootstrap.
# Public contract: Export `build_request_bootstrap_statements` for request and correspondence schema creation.

from __future__ import annotations

from collections.abc import Callable

from . import table_names as tables


def build_request_bootstrap_statements(qualify: Callable[[str], str]) -> list[str]:
    return [
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.ADHOC_REQUESTS)} (
            id STRING PRIMARY KEY,
            business_id STRING NOT NULL,
            request_type STRING NOT NULL,
            source STRING NOT NULL,
            origin_channel STRING,
            requester_name STRING,
            requester_email STRING,
            state_contact_name STRING,
            state_contact_email STRING,
            related_report_id STRING,
            related_report_name STRING,
            impacted_staff_json STRING NOT NULL,
            due_date STRING,
            request_detail STRING NOT NULL,
            status STRING NOT NULL,
            resolution_summary STRING,
            submit_elsewhere INTEGER NOT NULL DEFAULT 0,
            owner_name STRING,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            updated_at STRING NOT NULL,
            updated_by STRING NOT NULL,
            closed_at STRING,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.REPORT_CHANGE_REQUESTS)} (
            id STRING PRIMARY KEY,
            business_id STRING NOT NULL,
            request_kind STRING NOT NULL,
            source STRING NOT NULL,
            origin_channel STRING,
            requester_name STRING,
            requester_email STRING,
            state_contact_name STRING,
            state_contact_email STRING,
            target_report_id STRING,
            target_report_name STRING,
            due_date STRING,
            requested_changes_summary STRING NOT NULL,
            status STRING NOT NULL,
            implementation_outcome STRING,
            implemented_report_id STRING,
            owner_name STRING,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            updated_at STRING NOT NULL,
            updated_by STRING NOT NULL,
            closed_at STRING,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.CORRESPONDENCE)} (
            id STRING PRIMARY KEY,
            parent_entity_type STRING NOT NULL,
            parent_entity_id STRING NOT NULL,
            direction STRING NOT NULL,
            channel STRING NOT NULL,
            occurred_at STRING NOT NULL,
            participants_json STRING NOT NULL,
            subject STRING NOT NULL,
            summary STRING NOT NULL,
            external_message_id STRING,
            external_thread_id STRING,
            evidence_url STRING,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            updated_at STRING NOT NULL,
            updated_by STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
    ]


__all__ = ["build_request_bootstrap_statements"]
