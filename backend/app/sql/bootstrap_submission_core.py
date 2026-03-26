# Breadcrumbs: backend > app > sql > bootstrap submission core
# Purpose: Hold submission workflow and artifact bootstrap DDL outside the approval-runtime table set.
# Public contract: Exports build_submission_core_bootstrap_statements used by submission bootstrap composition.
from __future__ import annotations

from collections.abc import Callable

from . import table_names as tables


# Section: submission workflow bootstrap DDL

def build_submission_core_bootstrap_statements(qualify: Callable[[str], str]) -> list[str]:
    return [
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.SUBMISSION_INSTANCES)} (
            id STRING PRIMARY KEY,
            submission_id STRING NOT NULL,
            report_id STRING NOT NULL,
            report_name STRING NOT NULL,
            payor STRING NOT NULL,
            state STRING NOT NULL,
            lob STRING NOT NULL,
            regulatory_body STRING NOT NULL,
            frequency STRING NOT NULL,
            period_start STRING NOT NULL,
            period_end STRING NOT NULL,
            workflow_state STRING NOT NULL,
            internal_data_ready STRING,
            idd STRING,
            due_to_plan STRING,
            due_to_state STRING,
            submitted_date STRING,
            assigned_analyst STRING,
            risk_level STRING NOT NULL,
            days_until_due INTEGER NOT NULL,
            report_format STRING,
            layout_version STRING,
            status STRING NOT NULL,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            updated_at STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.SUBMISSION_TASKS)} (
            id STRING PRIMARY KEY,
            submission_id STRING NOT NULL,
            task_name STRING NOT NULL,
            status STRING NOT NULL,
            assignee STRING NOT NULL,
            due_date STRING NOT NULL,
            created_at STRING NOT NULL,
            completed_at STRING,
            description STRING,
            step_order INTEGER,
            step_type STRING,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.SUBMISSION_ARTIFACTS)} (
            id STRING PRIMARY KEY,
            submission_id STRING NOT NULL,
            artifact_name STRING NOT NULL,
            artifact_url STRING NOT NULL,
            artifact_type STRING NOT NULL,
            version STRING NOT NULL,
            uploaded_by STRING NOT NULL,
            uploaded_at STRING NOT NULL,
            file_size STRING,
            status STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.SUBMISSION_ACTIONS)} (
            id STRING PRIMARY KEY,
            submission_id STRING NOT NULL,
            action_type STRING NOT NULL,
            reason STRING,
            effective_date STRING,
            comments STRING,
            metadata_json STRING NOT NULL,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.SUBMISSION_COMMENTS)} (
            id STRING PRIMARY KEY,
            submission_id STRING NOT NULL,
            author STRING NOT NULL,
            author_role STRING NOT NULL,
            content STRING NOT NULL,
            created_at STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.SUBMISSION_ACTIVITY)} (
            id STRING PRIMARY KEY,
            submission_id STRING NOT NULL,
            action STRING NOT NULL,
            actor STRING NOT NULL,
            timestamp STRING NOT NULL,
            details STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
    ]


__all__ = ["build_submission_core_bootstrap_statements"]
