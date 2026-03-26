"""
Breadcrumbs: backend > app > lib > performance logging
Purpose: Emit low-overhead threshold-based diagnostics for slow API routes, SQL operations, and Databricks gateway waits.
Public contract: Exports performance logging helpers used by backend request and SQL instrumentation.
"""
from __future__ import annotations

import logging
import re


LOGGER = logging.getLogger("rrlms.performance")
_WHITESPACE_PATTERN = re.compile(r"\s+")


def log_slow_request(
    *,
    route_key: str,
    status_code: int,
    latency_ms: int,
    db_borrows: int,
    threshold_ms: int,
) -> None:
    if threshold_ms <= 0 or latency_ms < threshold_ms:
        return
    LOGGER.warning(
        "slow_request route=%s status=%s latency_ms=%s db_borrows=%s threshold_ms=%s",
        route_key,
        status_code,
        latency_ms,
        db_borrows,
        threshold_ms,
    )


def log_slow_sql(
    *,
    operation_name: str,
    backend: str,
    auth_mode: str,
    latency_ms: int,
    threshold_ms: int,
    row_count: int | None = None,
    statement: str | None = None,
) -> None:
    if threshold_ms <= 0 or latency_ms < threshold_ms:
        return
    row_count_value = "unknown" if row_count is None else str(row_count)
    LOGGER.warning(
        "slow_sql operation=%s backend=%s auth_mode=%s latency_ms=%s rows=%s threshold_ms=%s statement=%s",
        operation_name,
        backend,
        auth_mode,
        latency_ms,
        row_count_value,
        threshold_ms,
        summarize_statement(statement),
    )


def log_slow_sql_gateway_wait(
    *,
    latency_ms: int,
    threshold_ms: int,
    cache_key_kind: str,
) -> None:
    if threshold_ms <= 0 or latency_ms < threshold_ms:
        return
    LOGGER.warning(
        "slow_sql_gateway_wait cache_key_kind=%s latency_ms=%s threshold_ms=%s",
        cache_key_kind,
        latency_ms,
        threshold_ms,
    )


def summarize_statement(statement: str | None, *, max_length: int = 180) -> str:
    if not statement:
        return "unknown"
    normalized = _WHITESPACE_PATTERN.sub(" ", statement).strip()
    if len(normalized) <= max_length:
        return normalized
    return f"{normalized[: max_length - 3]}..."


__all__ = [
    "log_slow_request",
    "log_slow_sql",
    "log_slow_sql_gateway_wait",
    "summarize_statement",
]
