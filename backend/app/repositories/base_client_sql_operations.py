# Breadcrumbs: backend > app > repositories > base client sql operations
# Purpose: Hold SQL execution and row-conversion helpers outside the main database client connection manager.
# Public contract: Exports DatabaseClientSqlOperationsMixin used by DatabaseClient for execute and fetch operations.
from __future__ import annotations

import sqlite3
from typing import Any

from ..lib.performance_logging import log_slow_sql, summarize_statement


# Section: SQL execution helpers

class DatabaseClientSqlOperationsMixin:
    def execute(
        self,
        statement: str,
        params: list[Any] | tuple[Any, ...] | None = None,
        user_token: str | None = None,
        operation_name: str | None = None,
    ) -> None:
        label = operation_name or summarize_statement(statement)
        started_at = self._now()
        try:
            with self.connect(user_token) as connection:
                cursor = connection.cursor()
                try:
                    cursor.execute(statement, params or [])
                finally:
                    cursor.close()
        finally:
            self._log_sql_operation(operation_name=label, statement=statement, started_at=started_at, row_count=None)

    def execute_many(
        self,
        statement: str,
        param_rows: list[list[Any]] | list[tuple[Any, ...]],
        user_token: str | None = None,
        operation_name: str | None = None,
    ) -> None:
        if not param_rows:
            return
        label = operation_name or summarize_statement(statement)
        started_at = self._now()
        try:
            with self.connect(user_token) as connection:
                cursor = connection.cursor()
                try:
                    cursor.executemany(statement, param_rows)
                finally:
                    cursor.close()
        finally:
            self._log_sql_operation(operation_name=label, statement=statement, started_at=started_at, row_count=len(param_rows))

    def fetch_one(
        self,
        statement: str,
        params: list[Any] | tuple[Any, ...] | None = None,
        user_token: str | None = None,
        operation_name: str | None = None,
    ) -> dict[str, Any] | None:
        label = operation_name or summarize_statement(statement)
        started_at = self._now()
        row_count = 0
        try:
            with self.connect(user_token) as connection:
                cursor = connection.cursor()
                try:
                    cursor.execute(statement, params or [])
                    row = cursor.fetchone()
                    result = None if row is None else self._row_to_dict(row)
                    row_count = 0 if row is None else 1
                finally:
                    cursor.close()
        finally:
            self._log_sql_operation(operation_name=label, statement=statement, started_at=started_at, row_count=row_count)
        return result

    def fetch_all(
        self,
        statement: str,
        params: list[Any] | tuple[Any, ...] | None = None,
        user_token: str | None = None,
        operation_name: str | None = None,
    ) -> list[dict[str, Any]]:
        label = operation_name or summarize_statement(statement)
        started_at = self._now()
        result: list[dict[str, Any]] = []
        try:
            with self.connect(user_token) as connection:
                cursor = connection.cursor()
                try:
                    cursor.execute(statement, params or [])
                    result = [self._row_to_dict(row) for row in cursor.fetchall()]
                finally:
                    cursor.close()
        finally:
            self._log_sql_operation(operation_name=label, statement=statement, started_at=started_at, row_count=len(result))
        return result

    @staticmethod
    def _row_to_dict(row: Any) -> dict[str, Any]:
        if isinstance(row, sqlite3.Row):
            return dict(row)
        if hasattr(row, "asDict"):
            return row.asDict()
        if isinstance(row, dict):
            return row
        raise TypeError(f"Unsupported row type: {type(row)!r}")

    def _log_sql_operation(
        self,
        *,
        operation_name: str,
        statement: str,
        started_at: float,
        row_count: int | None,
    ) -> None:
        elapsed_ms = max(0, int(round((self._now() - started_at) * 1000)))
        log_slow_sql(
            operation_name=operation_name,
            backend=self.settings.data_backend,
            auth_mode=self.settings.sql_auth_mode,
            latency_ms=elapsed_ms,
            threshold_ms=self.settings.slow_sql_threshold_ms,
            row_count=row_count,
            statement=statement,
        )

    @staticmethod
    def _now() -> float:
        from time import monotonic

        return monotonic()
