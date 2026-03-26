"""
Breadcrumbs: backend > app > lib > databricks sql gateway idle
Purpose: Manage idle Databricks SQL connection buckets outside the main gateway implementation.
Public contract: Exports idle-connection helpers used by DatabricksSqlGateway to track, prune, and close pooled connections.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any


# Section: idle connection bucket helpers

@dataclass
class IdleDatabricksConnection:
    connection: Any
    expires_at: float


def close_connection(connection: Any) -> None:
    close = getattr(connection, "close", None)
    if callable(close):
        close()


def collect_idle_connections(
    idle_connections: dict[tuple[str, ...], list[IdleDatabricksConnection]],
) -> list[Any]:
    connections = [
        idle_connection.connection
        for bucket in idle_connections.values()
        for idle_connection in bucket
    ]
    idle_connections.clear()
    return connections


def count_idle_connections(
    idle_connections: dict[tuple[str, ...], list[IdleDatabricksConnection]],
) -> int:
    return sum(len(bucket) for bucket in idle_connections.values())


def prune_expired_connections(
    idle_connections: dict[tuple[str, ...], list[IdleDatabricksConnection]],
    now: float,
) -> list[Any]:
    expired_connections: list[Any] = []
    for key, bucket in list(idle_connections.items()):
        live_items = [item for item in bucket if item.expires_at > now]
        expired_connections.extend(item.connection for item in bucket if item.expires_at <= now)
        if live_items:
            idle_connections[key] = live_items
        else:
            idle_connections.pop(key, None)
    return expired_connections
