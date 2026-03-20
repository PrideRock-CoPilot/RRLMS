# Breadcrumbs: backend > app > sql > bootstrap reporting
# Purpose: Hold bootstrap DDL for report-definition and catalog-support tables.
# Public contract: Exports the reporting-domain bootstrap statements used by the bootstrap entrypoint.
from __future__ import annotations

from collections.abc import Callable

from . import table_names as tables


def build_reporting_bootstrap_statements(qualify: Callable[[str], str]) -> list[str]:
    return [
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.REPORT_DEFINITIONS)} (
            id STRING PRIMARY KEY,
            report_name STRING NOT NULL,
            payor STRING NOT NULL,
            state STRING NOT NULL,
            lob STRING NOT NULL,
            regulatory_body STRING NOT NULL,
            frequency STRING NOT NULL,
            due_day INTEGER,
            sla_profile_id STRING,
            description STRING,
            submission_channel STRING NOT NULL,
            selected_layout_template_id STRING,
            report_formats_json STRING NOT NULL,
            approval_path_json STRING NOT NULL,
            workflow_steps_json STRING NOT NULL DEFAULT '[]',
            workflow_timeline_json STRING NOT NULL,
            email_template_id STRING,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            updated_at STRING NOT NULL,
            updated_by STRING NOT NULL,
            deactivated_at STRING,
            deactivated_by STRING
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.REPORT_LAYOUT_TEMPLATES)} (
            id STRING PRIMARY KEY,
            report_id STRING NOT NULL,
            template_name STRING NOT NULL,
            version STRING NOT NULL,
            delimiter STRING NOT NULL,
            include_headers INTEGER NOT NULL DEFAULT 1,
            custom_header_row STRING,
            include_footers INTEGER NOT NULL DEFAULT 0,
            footer_content STRING,
            filename_pattern STRING NOT NULL,
            sections_json STRING NOT NULL,
            effective_date STRING,
            expiration_date STRING,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.REPORT_SQL_QUERIES)} (
            id STRING PRIMARY KEY,
            report_id STRING NOT NULL,
            query_text STRING NOT NULL,
            version STRING NOT NULL,
            change_description STRING,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.REPORT_STORAGE_LINKS)} (
            id STRING PRIMARY KEY,
            report_id STRING NOT NULL,
            link_type STRING NOT NULL,
            link_url STRING NOT NULL,
            link_name STRING NOT NULL,
            description STRING,
            created_at STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.REPORT_NOTES)} (
            id STRING PRIMARY KEY,
            report_id STRING NOT NULL,
            content STRING NOT NULL,
            author STRING NOT NULL,
            created_at STRING NOT NULL,
            is_pinned INTEGER NOT NULL DEFAULT 0,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.REPORT_COMMENTS)} (
            id STRING PRIMARY KEY,
            report_id STRING NOT NULL,
            tab_context STRING NOT NULL,
            content STRING NOT NULL,
            author STRING NOT NULL,
            author_role STRING NOT NULL,
            created_at STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
    ]
