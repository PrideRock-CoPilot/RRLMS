# Breadcrumbs: backend > app > sql > bootstrap submission governance
# Purpose: Build the submission-governance DDL statements used during explicit runtime bootstrap.
# Public contract: Export `build_submission_governance_bootstrap_statements` for governance schema creation.

from __future__ import annotations

from collections.abc import Callable

from . import table_names as tables


def build_submission_governance_bootstrap_statements(qualify: Callable[[str], str]) -> list[str]:
    return [
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.SUBMISSION_ATTESTATIONS)} (
            id STRING PRIMARY KEY,
            submission_id STRING NOT NULL,
            attestation_type STRING NOT NULL,
            requested_role STRING,
            requested_from STRING,
            due_at STRING,
            status STRING NOT NULL,
            comments STRING,
            responded_at STRING,
            bypass_reason STRING,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            updated_at STRING NOT NULL,
            updated_by STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.SUBMISSION_EXTERNAL_EVENTS)} (
            id STRING PRIMARY KEY,
            submission_id STRING NOT NULL,
            stage STRING NOT NULL,
            event_date STRING NOT NULL,
            summary STRING NOT NULL,
            metadata_json STRING NOT NULL,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.SUBMISSION_EVIDENCE)} (
            id STRING PRIMARY KEY,
            submission_id STRING NOT NULL,
            external_event_id STRING,
            evidence_type STRING NOT NULL,
            storage_provider STRING NOT NULL,
            reference_url STRING NOT NULL,
            checksum_hash STRING,
            captured_at STRING NOT NULL,
            captured_by STRING NOT NULL,
            retention_until STRING,
            description STRING,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            updated_at STRING NOT NULL,
            updated_by STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.SUBMISSION_CORRECTIVE_ACTIONS)} (
            id STRING PRIMARY KEY,
            submission_id STRING NOT NULL,
            external_event_id STRING,
            issue_source STRING NOT NULL,
            issue_identified_at STRING NOT NULL,
            resubmission_reason STRING NOT NULL,
            resubmission_due_date STRING,
            corrective_action_summary STRING NOT NULL,
            resolution_summary STRING,
            closed_at STRING,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            updated_at STRING NOT NULL,
            updated_by STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
    ]


__all__ = ["build_submission_governance_bootstrap_statements"]
