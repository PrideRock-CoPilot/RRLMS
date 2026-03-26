"""
Breadcrumbs: backend > app > lib > runtime metrics
Purpose: Track in-process request and SQL runtime telemetry for diagnostics and performance certification.
Public contract: Exports RuntimeMetricsRegistry for API request instrumentation and admin diagnostics snapshots.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from threading import RLock
from typing import Any


_LATENCY_BUCKETS = (
    ("le_100ms", 100),
    ("le_250ms", 250),
    ("le_500ms", 500),
    ("le_1000ms", 1000),
    ("le_1500ms", 1500),
    ("le_3000ms", 3000),
    ("gt_3000ms", None),
)


@dataclass
class _RequestRouteMetrics:
    in_flight: int = 0
    peak_in_flight: int = 0
    count: int = 0
    status_buckets: dict[str, int] = field(default_factory=dict)
    latency_buckets: dict[str, int] = field(
        default_factory=lambda: {label: 0 for label, _ in _LATENCY_BUCKETS}
    )
    latency_ms_total: int = 0
    latency_ms_max: int = 0
    db_borrows_total: int = 0
    db_borrows_max: int = 0


class RuntimeMetricsRegistry:
    def __init__(self) -> None:
        self._lock = RLock()
        self._overall = _RequestRouteMetrics()
        self._routes: dict[str, _RequestRouteMetrics] = {}

    # Section: request lifecycle

    def begin_request(self, route_key: str) -> None:
        with self._lock:
            for metrics in (self._overall, self._route_metrics(route_key)):
                metrics.in_flight += 1
                metrics.peak_in_flight = max(metrics.peak_in_flight, metrics.in_flight)

    def finish_request(
        self,
        route_key: str,
        *,
        status_code: int,
        latency_ms: int,
        db_borrows: int,
    ) -> None:
        with self._lock:
            route_metrics = self._route_metrics(route_key)
            for metrics in (self._overall, route_metrics):
                metrics.in_flight = max(0, metrics.in_flight - 1)
                metrics.count += 1
                metrics.status_buckets[str(status_code)] = (
                    metrics.status_buckets.get(str(status_code), 0) + 1
                )
                metrics.latency_buckets[self._latency_bucket_label(latency_ms)] += 1
                metrics.latency_ms_total += latency_ms
                metrics.latency_ms_max = max(metrics.latency_ms_max, latency_ms)
                metrics.db_borrows_total += db_borrows
                metrics.db_borrows_max = max(metrics.db_borrows_max, db_borrows)

    # Section: diagnostics snapshots

    def snapshot(self, *, sql_gateway: dict[str, Any] | None = None) -> dict[str, Any]:
        with self._lock:
            routes = {
                route_key: self._serialize(metrics)
                for route_key, metrics in sorted(self._routes.items())
            }
            payload = {
                "requests": {
                    "overall": self._serialize(self._overall),
                    "routes": routes,
                },
            }
        if sql_gateway is not None:
            payload["sql_gateway"] = sql_gateway
        return payload

    # Section: internal helpers

    def _route_metrics(self, route_key: str) -> _RequestRouteMetrics:
        return self._routes.setdefault(route_key, _RequestRouteMetrics())

    @staticmethod
    def _latency_bucket_label(latency_ms: int) -> str:
        for label, limit in _LATENCY_BUCKETS:
            if limit is None or latency_ms <= limit:
                return label
        return "gt_3000ms"

    @staticmethod
    def _serialize(metrics: _RequestRouteMetrics) -> dict[str, Any]:
        average_latency_ms = (
            round(metrics.latency_ms_total / metrics.count, 2) if metrics.count else 0.0
        )
        average_db_borrows = (
            round(metrics.db_borrows_total / metrics.count, 2) if metrics.count else 0.0
        )
        return {
            "in_flight": metrics.in_flight,
            "peak_in_flight": metrics.peak_in_flight,
            "count": metrics.count,
            "status_buckets": dict(sorted(metrics.status_buckets.items())),
            "latency_buckets": dict(metrics.latency_buckets),
            "latency_ms": {
                "average": average_latency_ms,
                "max": metrics.latency_ms_max,
                "total": metrics.latency_ms_total,
            },
            "db_borrows_per_request": {
                "average": average_db_borrows,
                "max": metrics.db_borrows_max,
                "total": metrics.db_borrows_total,
            },
        }


__all__ = ["RuntimeMetricsRegistry"]
