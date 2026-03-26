"""
Breadcrumbs: backend > app > lib > databricks sql gateway metrics
Purpose: Track Databricks SQL gateway pool counters and wait-time telemetry outside the gateway implementation.
Public contract: Exports DatabricksSqlGatewayMetrics used by DatabricksSqlGateway to maintain runtime metrics snapshots.
"""
from __future__ import annotations

from dataclasses import dataclass
from time import monotonic

from .performance_logging import log_slow_sql_gateway_wait


# Section: SQL gateway metrics

@dataclass
class DatabricksSqlGatewayMetrics:
    peak_active_connections: int = 0
    created_total: int = 0
    reused_total: int = 0
    closed_total: int = 0
    discarded_total: int = 0
    acquire_timeout_total: int = 0
    acquire_wait_count: int = 0
    acquire_wait_ms_total: int = 0
    acquire_wait_ms_max: int = 0

    def record_reuse(self, active_connections: int) -> None:
        self.reused_total += 1
        self.peak_active_connections = max(self.peak_active_connections, active_connections)

    def record_created(self, active_connections: int) -> None:
        self.created_total += 1
        self.peak_active_connections = max(self.peak_active_connections, active_connections)

    def record_closed(self, count: int = 1) -> None:
        self.closed_total += count

    def record_discard(self) -> None:
        self.discarded_total += 1

    def record_timeout(self) -> None:
        self.acquire_timeout_total += 1

    def record_wait(
        self,
        *,
        started_at: float,
        finished_at: float | None = None,
        cache_key_kind: str,
        threshold_ms: int,
    ) -> None:
        wait_ms = max(0, int(round(((finished_at or monotonic()) - started_at) * 1000)))
        self.acquire_wait_count += 1
        self.acquire_wait_ms_total += wait_ms
        self.acquire_wait_ms_max = max(self.acquire_wait_ms_max, wait_ms)
        log_slow_sql_gateway_wait(
            latency_ms=wait_ms,
            threshold_ms=threshold_ms,
            cache_key_kind=cache_key_kind,
        )

    def snapshot(
        self,
        *,
        idle_ttl_seconds: int,
        max_idle_per_key: int,
        max_active_connections: int,
        acquire_timeout_seconds: int,
        slow_wait_threshold_ms: int,
        active_connections: int,
        idle_connections: int,
    ) -> dict[str, object]:
        total_acquires = self.created_total + self.reused_total
        average_wait = round(self.acquire_wait_ms_total / self.acquire_wait_count, 2) if self.acquire_wait_count else 0.0
        reuse_ratio = round(self.reused_total / total_acquires, 4) if total_acquires else None
        return {
            "idle_ttl_seconds": idle_ttl_seconds,
            "max_idle_per_key": max_idle_per_key,
            "max_active": max_active_connections,
            "acquire_timeout_seconds": acquire_timeout_seconds,
            "slow_wait_threshold_ms": slow_wait_threshold_ms,
            "active": active_connections,
            "peak_active": self.peak_active_connections,
            "idle": idle_connections,
            "created_total": self.created_total,
            "reused_total": self.reused_total,
            "closed_total": self.closed_total,
            "discarded_total": self.discarded_total,
            "acquire_timeout_total": self.acquire_timeout_total,
            "acquire_wait_ms": {
                "average": average_wait,
                "max": self.acquire_wait_ms_max,
                "total": self.acquire_wait_ms_total,
            },
            "reuse_ratio": reuse_ratio,
        }
