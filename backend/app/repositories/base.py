from __future__ import annotations

from contextlib import contextmanager
from datetime import datetime, timezone
from importlib.metadata import PackageNotFoundError, version as package_version
import json
from pathlib import Path
import re
import sqlite3
from typing import Any
from uuid import uuid4

from ..config import Settings
from ..lib.auth import ActorContext
from ..services.dev_seed import (
    build_local_dev_admin_role_assignment_record,
    build_local_dev_admin_user_record,
    build_seed_payload,
)
from ..sql import table_names as tables
from ..sql.bootstrap import build_bootstrap_statements
from ..sql.query_store import render_query


SEED_TABLE_MAP = {
    "users": tables.USERS,
    "config_values": tables.CONFIG_VALUES,
    "sla_profiles": tables.SLA_PROFILES,
    "holidays": tables.HOLIDAYS,
    "role_scopes": tables.ROLE_SCOPES,
    "role_assignments": tables.ROLE_ASSIGNMENTS,
    "access_requests": tables.ACCESS_REQUESTS,
    "user_agreements": tables.USER_AGREEMENTS,
    "notification_rules": tables.NOTIFICATION_RULES,
    "email_templates": tables.EMAIL_TEMPLATES,
    "report_definitions": tables.REPORT_DEFINITIONS,
    "report_layout_templates": tables.REPORT_LAYOUT_TEMPLATES,
    "report_sql_queries": tables.REPORT_SQL_QUERIES,
    "report_storage_links": tables.REPORT_STORAGE_LINKS,
    "report_notes": tables.REPORT_NOTES,
    "report_comments": tables.REPORT_COMMENTS,
    "submission_instances": tables.SUBMISSION_INSTANCES,
    "submission_tasks": tables.SUBMISSION_TASKS,
    "submission_artifacts": tables.SUBMISSION_ARTIFACTS,
    "submission_approvals": tables.SUBMISSION_APPROVALS,
    "submission_comments": tables.SUBMISSION_COMMENTS,
    "submission_activity": tables.SUBMISSION_ACTIVITY,
    "export_jobs": tables.EXPORT_JOBS,
}


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def _strip_protocol(value: str | None) -> str | None:
    if value is None:
        return None
    return value.replace("https://", "").replace("http://", "").rstrip("/")


def _date_only(value: str | None) -> str | None:
    if not value:
        return value
    return value.split("T", 1)[0]


def _parse_version_parts(version_text: str) -> tuple[int, ...]:
    parts: list[int] = []
    for token in version_text.split("."):
        match = re.match(r"(\d+)", token)
        if not match:
            break
        parts.append(int(match.group(1)))
    return tuple(parts)


def _ensure_supported_databricks_connector() -> None:
    try:
        installed_version = package_version("databricks-sql-connector")
    except PackageNotFoundError as error:
        raise RuntimeError("databricks-sql-connector must be installed for Databricks backend support") from error

    if _parse_version_parts(installed_version) < (3, 0, 0):
        raise RuntimeError(
            "databricks-sql-connector>=3.0.0 is required because RRLMS relies on native parameterized query execution for Azure Databricks"
        )


class DatabaseClient:
    def __init__(self, settings: Settings):
        self.settings = settings
        if settings.data_backend == "sqlite":
            settings.sqlite_path.parent.mkdir(parents=True, exist_ok=True)

    @contextmanager
    def connect(self, user_token: str | None = None):
        if self.settings.data_backend == "sqlite":
            connection = sqlite3.connect(self.settings.sqlite_path)
            connection.row_factory = sqlite3.Row
            try:
                yield connection
                connection.commit()
            finally:
                connection.close()
            return

        if not self.settings.databricks_http_path:
            raise RuntimeError("RRLMS_DATABRICKS_HTTP_PATH must be set for databricks backend")

        _ensure_supported_databricks_connector()

        from databricks import sql as databricks_sql
        from databricks.sdk.core import Config

        connect_kwargs: dict[str, Any] = {
            "http_path": self.settings.databricks_http_path,
        }

        if user_token:
            host = _strip_protocol(self.settings.databricks_host)
            if not host:
                raise RuntimeError("DATABRICKS_HOST must be set for Databricks user authorization")
            connect_kwargs["server_hostname"] = host
            connect_kwargs["access_token"] = user_token
        else:
            cfg = Config()
            host = _strip_protocol(cfg.host or self.settings.databricks_host)
            if not host:
                raise RuntimeError("DATABRICKS_HOST must be configured for app authorization")
            connect_kwargs["server_hostname"] = host
            connect_kwargs["credentials_provider"] = lambda: cfg.authenticate

        connection = databricks_sql.connect(**connect_kwargs)
        try:
            yield connection
            commit = getattr(connection, "commit", None)
            if callable(commit):
                commit()
        finally:
            connection.close()

    def execute(self, statement: str, params: list[Any] | tuple[Any, ...] | None = None, user_token: str | None = None) -> None:
        with self.connect(user_token) as connection:
            cursor = connection.cursor()
            try:
                cursor.execute(statement, params or [])
            finally:
                cursor.close()

    def fetch_one(self, statement: str, params: list[Any] | tuple[Any, ...] | None = None, user_token: str | None = None) -> dict[str, Any] | None:
        with self.connect(user_token) as connection:
            cursor = connection.cursor()
            try:
                cursor.execute(statement, params or [])
                row = cursor.fetchone()
                if row is None:
                    return None
                return self._row_to_dict(row)
            finally:
                cursor.close()

    def fetch_all(self, statement: str, params: list[Any] | tuple[Any, ...] | None = None, user_token: str | None = None) -> list[dict[str, Any]]:
        with self.connect(user_token) as connection:
            cursor = connection.cursor()
            try:
                cursor.execute(statement, params or [])
                rows = cursor.fetchall()
                return [self._row_to_dict(row) for row in rows]
            finally:
                cursor.close()

    def _row_to_dict(self, row: Any) -> dict[str, Any]:
        if isinstance(row, sqlite3.Row):
            return dict(row)
        if hasattr(row, "asDict"):
            return row.asDict()
        if isinstance(row, dict):
            return row
        raise TypeError(f"Unsupported row type: {type(row)!r}")


class RrlmsRepositoryBase:
    def __init__(self, settings: Settings):
        self.settings = settings
        self.db = DatabaseClient(settings)

    def bootstrap(self) -> None:
        if self.settings.data_backend == "databricks":
            self.db.execute(
                f"CREATE SCHEMA IF NOT EXISTS {self.settings.databricks_catalog}.{self.settings.databricks_schema}"
            )

        for statement in build_bootstrap_statements(self.qualify):
            self.db.execute(statement)

        self._apply_schema_migrations()

        if self.settings.enable_dev_seed:
            seed_payload = build_seed_payload(self.settings)
            if self._table_empty(tables.USERS):
                self._apply_seed_payload(seed_payload)
            self._ensure_local_dev_access_records()

    def qualify(self, table_name: str) -> str:
        if self.settings.data_backend == "databricks":
            return f"{self.settings.databricks_catalog}.{self.settings.databricks_schema}.{table_name}"
        return table_name

    def _sql(self, query_name: str, **format_values: str) -> str:
        return render_query(query_name, **format_values)

    def _execute_sql(
        self,
        query_name: str,
        params: list[Any] | tuple[Any, ...] | None = None,
        user_token: str | None = None,
        **format_values: str,
    ) -> None:
        self.db.execute(self._sql(query_name, **format_values), params or [], user_token=user_token)

    def _fetch_one_sql(
        self,
        query_name: str,
        params: list[Any] | tuple[Any, ...] | None = None,
        user_token: str | None = None,
        **format_values: str,
    ) -> dict[str, Any] | None:
        return self.db.fetch_one(self._sql(query_name, **format_values), params or [], user_token=user_token)

    def _fetch_all_sql(
        self,
        query_name: str,
        params: list[Any] | tuple[Any, ...] | None = None,
        user_token: str | None = None,
        **format_values: str,
    ) -> list[dict[str, Any]]:
        return self.db.fetch_all(self._sql(query_name, **format_values), params or [], user_token=user_token)

    def _table_empty(self, table_name: str) -> bool:
        row = self._fetch_one_sql(
            "shared/select_count.sql",
            table=self.qualify(table_name),
        )
        return row is None or int(row["total"]) == 0

    def _apply_schema_migrations(self) -> None:
        self._ensure_optional_columns(
            table_name=self.qualify(tables.REPORT_DEFINITIONS),
            sqlite_columns={
                "workflow_steps_json": "STRING NOT NULL DEFAULT '[]'",
            },
            databricks_columns={
                "workflow_steps_json": "STRING",
            },
        )
        self._ensure_optional_columns(
            table_name=self.qualify(tables.SUBMISSION_TASKS),
            sqlite_columns={
                "step_order": "INTEGER",
                "step_type": "STRING",
            },
            databricks_columns={
                "step_order": "INTEGER",
                "step_type": "STRING",
            },
        )
        self._ensure_optional_columns(
            table_name=self.qualify(tables.SUBMISSION_APPROVALS),
            sqlite_columns={
                "sla_days": "INTEGER",
                "is_required": "INTEGER NOT NULL DEFAULT 1",
            },
            databricks_columns={
                "sla_days": "INTEGER",
                "is_required": "INTEGER",
            },
        )
        self._ensure_optional_columns(
            table_name=self.qualify(tables.EXPORT_JOBS),
            sqlite_columns={
                "requested_by_actor_email": "STRING",
            },
            databricks_columns={
                "requested_by_actor_email": "STRING",
            },
        )

    def _ensure_optional_columns(
        self,
        *,
        table_name: str,
        sqlite_columns: dict[str, str],
        databricks_columns: dict[str, str],
    ) -> None:
        if self.settings.data_backend == "sqlite":
            with self.db.connect() as connection:
                cursor = connection.cursor()
                try:
                    cursor.execute(f"PRAGMA table_info({table_name})")
                    columns = {
                        str(row["name"])
                        for row in cursor.fetchall()
                        if isinstance(row, sqlite3.Row)
                    }
                    for column_name, column_definition in sqlite_columns.items():
                        if column_name in columns:
                            continue
                        cursor.execute(
                            f"ALTER TABLE {table_name} ADD COLUMN {column_name} {column_definition}"
                        )
                finally:
                    cursor.close()
            return

        for column_name, column_definition in databricks_columns.items():
            try:
                self.db.execute(
                    f"ALTER TABLE {table_name} ADD COLUMNS ({column_name} {column_definition})"
                )
            except Exception as error:  # pragma: no cover - connector-specific duplicate-column handling
                message = str(error).lower()
                if "already exists" in message or "duplicate" in message:
                    continue
                raise

    def _apply_seed_payload(self, payload: dict[str, list[dict[str, Any]]]) -> None:
        for payload_key, table_name in SEED_TABLE_MAP.items():
            for record in payload.get(payload_key, []):
                existing = self._fetch_one_sql(
                    "shared/select_existing_id.sql",
                    [record["id"]],
                    table=self.qualify(table_name),
                )
                if not existing:
                    self._insert(table_name, record)

    def _ensure_local_dev_access_records(self) -> None:
        self._upsert(
            tables.USERS,
            build_local_dev_admin_user_record(self.settings),
        )
        self._upsert(
            tables.ROLE_ASSIGNMENTS,
            build_local_dev_admin_role_assignment_record(self.settings),
        )

    def _normalize_value(self, value: Any) -> Any:
        if isinstance(value, bool):
            return 1 if value else 0
        if isinstance(value, (dict, list)):
            return json.dumps(value)
        if isinstance(value, Path):
            return str(value)
        return value

    def _parse_json(self, value: Any, fallback: Any) -> Any:
        if value in (None, ""):
            return fallback
        if isinstance(value, (dict, list)):
            return value
        try:
            return json.loads(value)
        except (TypeError, json.JSONDecodeError):
            return fallback

    def _insert(self, table_name: str, record: dict[str, Any], user_token: str | None = None) -> None:
        columns = list(record.keys())
        placeholders = ", ".join(["?"] * len(columns))
        sql = self._sql(
            "shared/insert_record.sql",
            table=self.qualify(table_name),
            columns=", ".join(columns),
            placeholders=placeholders,
        )
        params = [self._normalize_value(record[column]) for column in columns]
        self.db.execute(sql, params, user_token=user_token)

    def _update(self, table_name: str, record: dict[str, Any], user_token: str | None = None) -> None:
        columns = [column for column in record.keys() if column != "id"]
        assignments = ", ".join(f"{column} = ?" for column in columns)
        sql = self._sql(
            "shared/update_record_by_id.sql",
            table=self.qualify(table_name),
            assignments=assignments,
        )
        params = [self._normalize_value(record[column]) for column in columns] + [record["id"]]
        self.db.execute(sql, params, user_token=user_token)

    def _upsert(self, table_name: str, record: dict[str, Any], user_token: str | None = None) -> None:
        exists = self._fetch_one_sql(
            "shared/select_existing_id.sql",
            [record["id"]],
            user_token=user_token,
            table=self.qualify(table_name),
        )
        if exists:
            self._update(table_name, record, user_token=user_token)
        else:
            self._insert(table_name, record, user_token=user_token)

    def _next_id(self, prefix: str, table_name: str) -> str:
        rows = self._fetch_all_sql(
            "shared/select_ids.sql",
            table=self.qualify(table_name),
            column="id",
        )
        highest = 0
        pattern = re.compile(rf"{re.escape(prefix)}-(\d+)$")
        for row in rows:
            value = row.get("id", "")
            match = pattern.search(value)
            if match:
                highest = max(highest, int(match.group(1)))
        return f"{prefix}-{highest + 1:03d}"

    def _next_submission_id(self) -> str:
        rows = self._fetch_all_sql(
            "submissions/select_submission_ids.sql",
            table=self.qualify(tables.SUBMISSION_INSTANCES),
        )
        highest = 0
        pattern = re.compile(r"SUB-(\d{4})-(\d+)$")
        current_year = datetime.now(timezone.utc).year
        for row in rows:
            value = row.get("submission_id", "")
            match = pattern.search(value)
            if match and int(match.group(1)) == current_year:
                highest = max(highest, int(match.group(2)))
        return f"SUB-{current_year}-{highest + 1:03d}"

    def _create_audit_event(
        self,
        entity_type: str,
        entity_id: str,
        action: str,
        actor: ActorContext,
        changes: dict[str, Any] | None = None,
        reason: str = "",
        comments: str = "",
    ) -> None:
        self._insert(
            tables.AUDIT_LOG,
            {
                "id": f"audit-{uuid4().hex}",
                "entity_type": entity_type,
                "entity_id": entity_id,
                "action": action,
                "actor_id": actor.actor_id,
                "actor_name": actor.actor_name,
                "actor_role": actor.actor_role,
                "reason": reason,
                "comments": comments,
                "changes_json": changes or {},
                "created_at": utc_now_iso(),
            },
            user_token=actor.user_token,
        )
