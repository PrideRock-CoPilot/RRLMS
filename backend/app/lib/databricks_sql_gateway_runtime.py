"""
Breadcrumbs: backend > app > lib > databricks sql gateway runtime
Purpose: Hold runtime, pruning, and metrics snapshot helpers outside the main Databricks SQL gateway pool implementation.
Public contract: Exports DatabricksSqlGatewayRuntimeMixin used by DatabricksSqlGateway to manage lifecycle and telemetry helpers.
"""
from __future__ import annotations

from typing import Any

from .databricks_sql_gateway_idle import (
    close_connection,
    collect_idle_connections,
    count_idle_connections,
    prune_expired_connections,
)


# Section: SQL gateway runtime helpers

class DatabricksSqlGatewayRuntimeMixin:
    def close_all(self) -> None:
        with self._condition:
            idle_connections = collect_idle_connections(self._idle_connections)
            self._metrics.record_closed(len(idle_connections))
        for connection in idle_connections:
            close_connection(connection)

    def discard(self, connection: Any) -> None:
        with self._condition:
            self._active_connections = max(0, self._active_connections - 1)
            self._metrics.record_discard()
            self._condition.notify()
        close_connection(connection)

    def snapshot(self) -> dict[str, Any]:
        with self._condition:
            self._close_pruned_connections_locked(self._clock())
            idle_count = count_idle_connections(self._idle_connections)
            return self._metrics.snapshot(
                idle_ttl_seconds=self.idle_ttl_seconds,
                max_idle_per_key=self.max_idle_per_key,
                max_active_connections=self.max_active_connections,
                acquire_timeout_seconds=self.acquire_timeout_seconds,
                slow_wait_threshold_ms=self.slow_wait_threshold_ms,
                active_connections=self._active_connections,
                idle_connections=idle_count,
            )

    def _close_pruned_connections_locked(self, now: float) -> None:
        expired_connections = prune_expired_connections(self._idle_connections, now)
        self._metrics.record_closed(len(expired_connections))
        for connection in expired_connections:
            close_connection(connection)

    def _record_acquire_wait_locked(
        self,
        started_at: float,
        finished_at: float,
        *,
        cache_key_kind: str,
    ) -> None:
        self._metrics.record_wait(
            started_at=started_at,
            finished_at=finished_at,
            cache_key_kind=cache_key_kind,
            threshold_ms=self.slow_wait_threshold_ms,
        )
