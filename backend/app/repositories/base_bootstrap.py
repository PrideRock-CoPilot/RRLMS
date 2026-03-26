# Breadcrumbs: backend > app > repositories > base bootstrap
# Purpose: Own repository schema bootstrap and migration helpers without mixing in seed or backfill behavior.
# Public contract: Exports repository bootstrap helpers used by the shared repository base facade.
from __future__ import annotations

import sqlite3

from ..sql.bootstrap import build_bootstrap_statements


# Section: schema bootstrap helpers


def bootstrap_repository(repository) -> None:
    if repository.settings.data_backend == "databricks":
        # DDL statements do not support parameterized queries.
        # Values come from environment-controlled Settings, never user input.
        repository.db.execute(
            f"CREATE SCHEMA IF NOT EXISTS {repository.settings.databricks_catalog}.{repository.settings.databricks_schema}"
        )

    for statement in build_bootstrap_statements(
        repository.qualify,
        enable_databricks_column_defaults=repository.settings.data_backend == "databricks",
    ):
        repository.db.execute(statement)

    apply_schema_migrations(repository)

def apply_schema_migrations(repository) -> None:
    from ..sql import table_names as tables

    optional_column_groups = (
        (
            tables.REPORT_DEFINITIONS,
            {"workflow_steps_json": "STRING NOT NULL DEFAULT '[]'"},
            {"workflow_steps_json": "STRING"},
        ),
        (
            tables.SUBMISSION_TASKS,
            {"step_order": "INTEGER", "step_type": "STRING"},
            {"step_order": "INTEGER", "step_type": "STRING"},
        ),
        (
            tables.SUBMISSION_APPROVALS,
            {"sla_days": "INTEGER", "is_required": "INTEGER NOT NULL DEFAULT 1"},
            {"sla_days": "INTEGER", "is_required": "INTEGER"},
        ),
        (
            tables.EXPORT_JOBS,
            {"requested_by_actor_email": "STRING"},
            {"requested_by_actor_email": "STRING"},
        ),
        (
            tables.APPROVAL_POLICY_DEFINITIONS,
            {
                "reminder_delay_unit": "STRING NOT NULL DEFAULT 'BUSINESS_DAYS'",
                "reminder_interval_unit": "STRING NOT NULL DEFAULT 'BUSINESS_DAYS'",
                "escalation_delay_unit": "STRING NOT NULL DEFAULT 'BUSINESS_DAYS'",
            },
            {
                "reminder_delay_unit": "STRING",
                "reminder_interval_unit": "STRING",
                "escalation_delay_unit": "STRING",
            },
        ),
    )
    for table_name, sqlite_columns, databricks_columns in optional_column_groups:
        ensure_optional_columns(
            repository,
            table_name=repository.qualify(table_name),
            sqlite_columns=sqlite_columns,
            databricks_columns=databricks_columns,
        )


def ensure_optional_columns(
    repository,
    *,
    table_name: str,
    sqlite_columns: dict[str, str],
    databricks_columns: dict[str, str],
) -> None:
    if repository.settings.data_backend == "sqlite":
        with repository.db.connect() as connection:
            cursor = connection.cursor()
            try:
                # PRAGMA and ALTER TABLE are DDL — parameterization is not supported.
                # table_name and column values are compile-time constants from table_names.py.
                cursor.execute(f"PRAGMA table_info({table_name})")
                columns = {
                    str(row["name"])
                    for row in cursor.fetchall()
                    if isinstance(row, sqlite3.Row)
                }
                for column_name, column_definition in sqlite_columns.items():
                    if column_name in columns:
                        continue
                    cursor.execute(f"ALTER TABLE {table_name} ADD COLUMN {column_name} {column_definition}")
            finally:
                cursor.close()
        return

    for column_name, column_definition in databricks_columns.items():
        try:
            repository.db.execute(
                f"ALTER TABLE {table_name} ADD COLUMNS ({column_name} {column_definition})"
            )
        except Exception as error:  # pragma: no cover - connector-specific duplicate-column handling
            message = str(error).lower()
            if "already exists" in message or "duplicate" in message:
                continue
            raise


__all__ = [
    "apply_schema_migrations",
    "bootstrap_repository",
    "ensure_optional_columns",
]
