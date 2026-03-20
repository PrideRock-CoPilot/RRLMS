# Breadcrumbs: backend > app > repositories > base
# Purpose: Own the stable repository base facade and shared repository entrypoints.
# Public contract: Exports the shared repository base class, database client, and timestamp helpers used across the backend.
from __future__ import annotations

from typing import Any

from ..config import Settings
from ..sql.query_store import render_query
from .base_bootstrap import (
    apply_schema_migrations,
    bootstrap_repository,
    ensure_optional_columns,
)
from .base_client import DatabaseClient
from .base_records import (
    create_audit_event,
    insert_record,
    next_id,
    next_submission_id,
    normalize_value,
    parse_json,
    update_record,
    upsert_record,
)
from .base_runtime import date_only as _date_only
from .base_runtime import utc_now_iso


class RrlmsRepositoryBase:
    def __init__(self, settings: Settings):
        self.settings = settings
        self.db = DatabaseClient(settings)

    def close(self) -> None:
        self.db.close()

    def bootstrap(self) -> None:
        bootstrap_repository(self)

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
        row = self._fetch_one_sql("shared/select_count.sql", table=self.qualify(table_name))
        return row is None or int(row["total"]) == 0

    def _apply_schema_migrations(self) -> None:
        apply_schema_migrations(self)

    def _ensure_optional_columns(
        self,
        *,
        table_name: str,
        sqlite_columns: dict[str, str],
        databricks_columns: dict[str, str],
    ) -> None:
        ensure_optional_columns(
            self,
            table_name=table_name,
            sqlite_columns=sqlite_columns,
            databricks_columns=databricks_columns,
        )

    def _normalize_value(self, value: Any) -> Any:
        return normalize_value(value)

    def _parse_json(self, value: Any, fallback: Any) -> Any:
        return parse_json(value, fallback)

    def _insert(self, table_name: str, record: dict[str, Any], user_token: str | None = None) -> None:
        insert_record(self, table_name, record, user_token=user_token)

    def _update(self, table_name: str, record: dict[str, Any], user_token: str | None = None) -> None:
        update_record(self, table_name, record, user_token=user_token)

    def _upsert(self, table_name: str, record: dict[str, Any], user_token: str | None = None) -> None:
        upsert_record(self, table_name, record, user_token=user_token)

    def _next_id(self, prefix: str, table_name: str) -> str:
        return next_id(self, prefix, table_name)

    def _next_submission_id(self) -> str:
        return next_submission_id(self)

    def _create_audit_event(
        self,
        entity_type: str,
        entity_id: str,
        action: str,
        actor,
        changes: dict[str, Any] | None = None,
        reason: str = "",
        comments: str = "",
    ) -> None:
        create_audit_event(
            self,
            entity_type,
            entity_id,
            action,
            actor,
            changes=changes,
            reason=reason,
            comments=comments,
        )


__all__ = ["DatabaseClient", "RrlmsRepositoryBase", "_date_only", "utc_now_iso"]
