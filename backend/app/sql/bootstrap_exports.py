# Breadcrumbs: backend > app > sql > bootstrap exports
# Purpose: Hold bootstrap DDL for audit and export tracking tables.
# Public contract: Exports the audit and export bootstrap statements used by the bootstrap entrypoint.
from __future__ import annotations

from collections.abc import Callable

from . import table_names as tables


def build_export_bootstrap_statements(qualify: Callable[[str], str]) -> list[str]:
    return [
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.AUDIT_LOG)} (
            id STRING PRIMARY KEY,
            entity_type STRING NOT NULL,
            entity_id STRING NOT NULL,
            action STRING NOT NULL,
            actor_id STRING NOT NULL,
            actor_name STRING NOT NULL,
            actor_role STRING NOT NULL,
            reason STRING,
            comments STRING,
            changes_json STRING NOT NULL,
            created_at STRING NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.EXPORT_JOBS)} (
            id STRING PRIMARY KEY,
            requested_at STRING NOT NULL,
            job_type STRING NOT NULL,
            format STRING NOT NULL,
            status STRING NOT NULL,
            runs INTEGER NOT NULL DEFAULT 0,
            requested_by STRING NOT NULL,
            requested_by_actor_email STRING,
            download_url STRING,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.EXPORT_ARTIFACTS)} (
            id STRING PRIMARY KEY,
            export_job_id STRING NOT NULL,
            file_name STRING NOT NULL,
            mime_type STRING NOT NULL,
            content_text STRING NOT NULL,
            created_at STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
    ]
