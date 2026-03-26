"""
Breadcrumbs: backend > app > lib > databricks sql gateway
Purpose: Reuse Databricks SQL connections safely across short-lived backend operations.
Public contract: Exports DatabricksSqlConnectionSpec, create_databricks_sql_connection, and DatabricksSqlGateway for repository-level SQL access.
"""
from __future__ import annotations

from contextlib import contextmanager
from threading import Condition, RLock
from time import monotonic
from typing import Any, Callable, Iterator

from .databricks_sql_connection import (
    DatabricksSqlConnectionSpec,
    DatabricksSqlGatewaySaturationError,
    create_databricks_sql_connection,
)
from .databricks_sql_gateway_idle import (
    IdleDatabricksConnection,
    close_connection,
)
from .databricks_sql_gateway_metrics import DatabricksSqlGatewayMetrics
from .databricks_sql_gateway_runtime import DatabricksSqlGatewayRuntimeMixin


# Section: gateway lifecycle

class DatabricksSqlGateway(DatabricksSqlGatewayRuntimeMixin):
    def __init__(
        self,
        *,
        idle_ttl_seconds: int,
        max_idle_per_key: int,
        max_active_connections: int = 32,
        acquire_timeout_seconds: int = 2,
        slow_wait_threshold_ms: int = 0,
        connection_factory: Callable[[DatabricksSqlConnectionSpec], Any] | None = None,
        clock: Callable[[], float] = monotonic,
    ) -> None:
        self.idle_ttl_seconds = max(0, idle_ttl_seconds)
        self.max_idle_per_key = max(1, max_idle_per_key)
        self.max_active_connections = max(1, max_active_connections)
        self.acquire_timeout_seconds = max(0, acquire_timeout_seconds)
        self.slow_wait_threshold_ms = max(0, slow_wait_threshold_ms)
        self._connection_factory = connection_factory or create_databricks_sql_connection
        self._clock = clock
        self._idle_connections: dict[tuple[str, ...], list[IdleDatabricksConnection]] = {}
        self._lock = RLock()
        self._condition = Condition(self._lock)
        self._active_connections = 0
        self._metrics = DatabricksSqlGatewayMetrics()

    @contextmanager
    def connection(self, spec: DatabricksSqlConnectionSpec) -> Iterator[Any]:
        connection = self.acquire(spec)
        try:
            yield connection
        except Exception:
            self.discard(connection)
            raise
        else:
            self.release(spec, connection)

    def acquire(self, spec: DatabricksSqlConnectionSpec) -> Any:
        key = spec.cache_key
        started_at = self._clock()
        deadline = started_at + self.acquire_timeout_seconds
        while True:
            with self._condition:
                self._close_pruned_connections_locked(self._clock())
                bucket = self._idle_connections.get(key)
                while bucket:
                    idle_connection = bucket.pop()
                    if idle_connection.expires_at > self._clock():
                        if not bucket:
                            self._idle_connections.pop(key, None)
                        self._active_connections += 1
                        self._metrics.record_reuse(self._active_connections)
                        self._record_acquire_wait_locked(
                            started_at,
                            self._clock(),
                            cache_key_kind=key[0] if key else "unknown",
                        )
                        return idle_connection.connection
                    self._metrics.record_closed()
                    close_connection(idle_connection.connection)
                if not bucket:
                    self._idle_connections.pop(key, None)

                if self._active_connections < self.max_active_connections:
                    self._active_connections += 1
                    break

                remaining = deadline - self._clock()
                if remaining <= 0:
                    self._metrics.record_timeout()
                    raise DatabricksSqlGatewaySaturationError(
                        "Databricks SQL gateway is saturated. Retry after current requests release leases."
                    )
                self._condition.wait(timeout=remaining)

        try:
            connection = self._connection_factory(spec)
        except Exception:
            with self._condition:
                self._active_connections = max(0, self._active_connections - 1)
                self._condition.notify()
            raise

        with self._condition:
            self._metrics.record_created(self._active_connections)
            self._record_acquire_wait_locked(
                started_at,
                self._clock(),
                cache_key_kind=key[0] if key else "unknown",
            )
        return connection

    def release(self, spec: DatabricksSqlConnectionSpec, connection: Any) -> None:
        key = spec.cache_key
        overflow_connection = None
        if self.idle_ttl_seconds <= 0:
            with self._condition:
                self._active_connections = max(0, self._active_connections - 1)
                self._metrics.record_closed()
                self._condition.notify()
            close_connection(connection)
            return

        idle_connection = IdleDatabricksConnection(
            connection=connection,
            expires_at=self._clock() + self.idle_ttl_seconds,
        )
        with self._condition:
            self._close_pruned_connections_locked(self._clock())
            bucket = self._idle_connections.setdefault(key, [])
            if len(bucket) >= self.max_idle_per_key:
                overflow_connection = bucket.pop(0).connection
                self._metrics.record_closed()
            bucket.append(idle_connection)
            self._active_connections = max(0, self._active_connections - 1)
            self._condition.notify()
        if overflow_connection is not None:
            close_connection(overflow_connection)

