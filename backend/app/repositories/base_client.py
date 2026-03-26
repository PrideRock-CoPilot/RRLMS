# Breadcrumbs: backend > app > repositories > base client
# Purpose: Own shared database connection behavior for repository access.
# Public contract: Exports the repository database client used by repository entrypoints.
from __future__ import annotations

from contextlib import contextmanager
from contextvars import ContextVar, Token
from dataclasses import dataclass
import sqlite3
from typing import Any

from ..config import Settings
from ..lib.databricks_runtime import resolve_app_databricks_credentials
from ..lib.databricks_sql_gateway import DatabricksSqlConnectionSpec, DatabricksSqlGateway
from .base_runtime import ensure_supported_databricks_connector
from .base_client_sql_operations import DatabaseClientSqlOperationsMixin


@dataclass
class _RequestConnectionScope:
    connection: Any | None = None
    spec: DatabricksSqlConnectionSpec | None = None
    db_borrows: int = 0
    depth: int = 0


@dataclass(frozen=True)
class RequestScopeHandle:
    token: Token[_RequestConnectionScope | None] | None
    scope: _RequestConnectionScope
    nested: bool = False


# Section: database connection lifecycle

class DatabaseClient(DatabaseClientSqlOperationsMixin):
    def __init__(self, settings: Settings):
        self.settings = settings
        if settings.data_backend == "sqlite":
            settings.sqlite_path.parent.mkdir(parents=True, exist_ok=True)
        self._databricks_gateway = DatabricksSqlGateway(
            idle_ttl_seconds=settings.databricks_sql_gateway_idle_ttl_seconds,
            max_idle_per_key=settings.databricks_sql_gateway_max_idle_per_key,
            max_active_connections=settings.databricks_sql_gateway_max_active,
            acquire_timeout_seconds=settings.databricks_sql_gateway_acquire_timeout_seconds,
            slow_wait_threshold_ms=settings.slow_sql_gateway_wait_threshold_ms,
        )
        self._request_scope: ContextVar[_RequestConnectionScope | None] = ContextVar(
            "rrlms_request_connection_scope",
            default=None,
        )

    @contextmanager
    def connect(self, user_token: str | None = None):
        scope = self._request_scope.get()
        if scope is not None:
            scope.db_borrows += 1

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
        if scope is not None:
            connection = self._request_connection(scope, user_token)
            try:
                yield connection
                commit = getattr(connection, "commit", None)
                if callable(commit):
                    commit()
            except Exception:
                self._rollback_if_supported(connection)
                if scope.connection is not None:
                    self._databricks_gateway.discard(scope.connection)
                    scope.connection = None
                    scope.spec = None
                raise
            return

        with self._databricks_gateway.connection(self._databricks_connection_spec(user_token)) as connection:
            try:
                yield connection
                commit = getattr(connection, "commit", None)
                if callable(commit):
                    commit()
            except Exception:
                self._rollback_if_supported(connection)
                raise

    def close(self) -> None:
        self._databricks_gateway.close_all()

    def start_request_scope(self) -> RequestScopeHandle:
        existing_scope = self._request_scope.get()
        if existing_scope is not None:
            existing_scope.depth += 1
            return RequestScopeHandle(token=None, scope=existing_scope, nested=True)
        scope = _RequestConnectionScope()
        token = self._request_scope.set(scope)
        return RequestScopeHandle(token=token, scope=scope)

    def finish_request_scope(self, handle: RequestScopeHandle) -> dict[str, int]:
        if handle.nested:
            handle.scope.depth = max(0, handle.scope.depth - 1)
            return {"db_borrows": handle.scope.db_borrows}

        try:
            if handle.scope.connection is not None and handle.scope.spec is not None:
                self._databricks_gateway.release(handle.scope.spec, handle.scope.connection)
                handle.scope.connection = None
                handle.scope.spec = None
            return {"db_borrows": handle.scope.db_borrows}
        finally:
            if handle.token is not None:
                self._request_scope.reset(handle.token)

    def runtime_metrics_snapshot(self) -> dict[str, Any]:
        snapshot = self._databricks_gateway.snapshot()
        snapshot.update(
            {
                "data_backend": self.settings.data_backend,
                "sql_auth_mode": self.settings.sql_auth_mode,
            }
        )
        return snapshot

    def _databricks_connection_spec(self, user_token: str | None) -> DatabricksSqlConnectionSpec:
        effective_user_token = user_token if self.settings.sql_auth_mode == "user" else None
        if effective_user_token:
            if not self.settings.databricks_host:
                raise RuntimeError(
                    "Databricks user authorization requires the workspace host to be configured "
                    "through app.yaml."
                )
            return DatabricksSqlConnectionSpec(
                host=self.settings.databricks_host,
                http_path=self.settings.databricks_http_path or "",
                access_token=effective_user_token,
            )

        credentials = resolve_app_databricks_credentials(self.settings)
        return DatabricksSqlConnectionSpec(
            host=credentials.host,
            http_path=self.settings.databricks_http_path or "",
            access_token=credentials.token,
            client_id=credentials.client_id,
            client_secret=credentials.client_secret,
        )

    def _request_connection(
        self,
        scope: _RequestConnectionScope,
        user_token: str | None,
    ) -> Any:
        spec = self._databricks_connection_spec(user_token)
        if scope.connection is None:
            scope.spec = spec
            scope.connection = self._databricks_gateway.acquire(spec)
            return scope.connection
        if scope.spec is None:
            raise RuntimeError("Request-scoped SQL state is invalid: connection spec is missing.")
        if scope.spec.cache_key != spec.cache_key:
            raise RuntimeError(
                "Request-scoped Databricks SQL reuse cannot switch auth identities within one request."
            )
        return scope.connection

    @staticmethod
    def _rollback_if_supported(connection: Any) -> None:
        rollback = getattr(connection, "rollback", None)
        if not callable(rollback):
            return
        try:
            rollback()
        except Exception as error:
            if "transactions are not supported on databricks" in str(error).lower():
                return
            raise


__all__ = ["DatabaseClient"]
