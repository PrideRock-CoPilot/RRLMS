# Breadcrumbs: backend > app > repositories > base client
# Purpose: Own shared database connection behavior for repository access.
# Public contract: Exports the repository database client used by repository entrypoints.
from __future__ import annotations

from contextlib import contextmanager
import sqlite3
from typing import Any

from ..config import Settings
from ..lib.databricks_runtime import resolve_app_databricks_credentials
from ..lib.databricks_sql_gateway import DatabricksSqlConnectionSpec, DatabricksSqlGateway
from .base_runtime import ensure_supported_databricks_connector


class DatabaseClient:
    def __init__(self, settings: Settings):
        self.settings = settings
        if settings.data_backend == "sqlite":
            settings.sqlite_path.parent.mkdir(parents=True, exist_ok=True)
        self._databricks_gateway = DatabricksSqlGateway(
            idle_ttl_seconds=settings.databricks_sql_gateway_idle_ttl_seconds,
            max_idle_per_key=settings.databricks_sql_gateway_max_idle_per_key,
        )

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
            raise RuntimeError(
                "Databricks backend requires RRLMS_SQL_WAREHOUSE_ID or "
                "RRLMS_DATABRICKS_HTTP_PATH to be configured in app.yaml."
            )

        ensure_supported_databricks_connector()
        with self._databricks_gateway.connection(self._databricks_connection_spec(user_token)) as connection:
            try:
                yield connection
                commit = getattr(connection, "commit", None)
                if callable(commit):
                    commit()
            except Exception:
                rollback = getattr(connection, "rollback", None)
                if callable(rollback):
                    rollback()
                raise

    def close(self) -> None:
        self._databricks_gateway.close_all()

    def execute(
        self,
        statement: str,
        params: list[Any] | tuple[Any, ...] | None = None,
        user_token: str | None = None,
    ) -> None:
        with self.connect(user_token) as connection:
            cursor = connection.cursor()
            try:
                cursor.execute(statement, params or [])
            finally:
                cursor.close()

    def fetch_one(
        self,
        statement: str,
        params: list[Any] | tuple[Any, ...] | None = None,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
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

    def fetch_all(
        self,
        statement: str,
        params: list[Any] | tuple[Any, ...] | None = None,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        with self.connect(user_token) as connection:
            cursor = connection.cursor()
            try:
                cursor.execute(statement, params or [])
                return [self._row_to_dict(row) for row in cursor.fetchall()]
            finally:
                cursor.close()

    def _databricks_connection_spec(self, user_token: str | None) -> DatabricksSqlConnectionSpec:
        if user_token:
            if not self.settings.databricks_host:
                raise RuntimeError(
                    "Databricks user authorization requires the workspace host to be configured "
                    "through app.yaml."
                )
            return DatabricksSqlConnectionSpec(
                host=self.settings.databricks_host,
                http_path=self.settings.databricks_http_path or "",
                access_token=user_token,
            )

        credentials = resolve_app_databricks_credentials(self.settings)
        return DatabricksSqlConnectionSpec(
            host=credentials.host,
            http_path=self.settings.databricks_http_path or "",
            access_token=credentials.token,
            client_id=credentials.client_id,
            client_secret=credentials.client_secret,
        )

    @staticmethod
    def _row_to_dict(row: Any) -> dict[str, Any]:
        if isinstance(row, sqlite3.Row):
            return dict(row)
        if hasattr(row, "asDict"):
            return row.asDict()
        if isinstance(row, dict):
            return row
        raise TypeError(f"Unsupported row type: {type(row)!r}")


__all__ = ["DatabaseClient"]
