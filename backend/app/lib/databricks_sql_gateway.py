from __future__ import annotations

from contextlib import contextmanager
from dataclasses import dataclass
from threading import RLock
from time import monotonic
from typing import Any, Callable, Iterator

from databricks.sdk.core import Config


def _strip_protocol(value: str | None) -> str | None:
    if value is None:
        return None
    return value.replace("https://", "").replace("http://", "").rstrip("/")


@dataclass(frozen=True)
class DatabricksSqlConnectionSpec:
    host: str
    http_path: str
    access_token: str | None = None
    client_id: str | None = None
    client_secret: str | None = None

    @property
    def server_hostname(self) -> str:
        hostname = _strip_protocol(self.host)
        if not hostname:
            raise RuntimeError("Databricks host is required for SQL connections.")
        return hostname

    @property
    def cache_key(self) -> tuple[str, ...]:
        if self.access_token:
            return ("token", self.server_hostname, self.http_path, self.access_token)
        return (
            "oauth",
            self.server_hostname,
            self.http_path,
            self.client_id or "",
            self.client_secret or "",
        )


@dataclass
class _IdleDatabricksConnection:
    key: tuple[str, ...]
    connection: Any
    expires_at: float


class DatabricksSqlGateway:
    def __init__(
        self,
        *,
        idle_ttl_seconds: int,
        max_idle_per_key: int,
        connection_factory: Callable[[DatabricksSqlConnectionSpec], Any] | None = None,
        clock: Callable[[], float] = monotonic,
    ) -> None:
        self.idle_ttl_seconds = max(0, idle_ttl_seconds)
        self.max_idle_per_key = max(1, max_idle_per_key)
        self._connection_factory = connection_factory or self._default_connection_factory
        self._clock = clock
        self._idle_connections: dict[tuple[str, ...], list[_IdleDatabricksConnection]] = {}
        self._lock = RLock()

    @contextmanager
    def connection(self, spec: DatabricksSqlConnectionSpec) -> Iterator[Any]:
        key = spec.cache_key
        connection = self._acquire(spec)
        try:
            yield connection
        except Exception:
            self._discard(connection)
            raise
        else:
            self._release(key, connection)

    def close_all(self) -> None:
        with self._lock:
            idle_connections = [
                idle_connection.connection
                for bucket in self._idle_connections.values()
                for idle_connection in bucket
            ]
            self._idle_connections.clear()

        for connection in idle_connections:
            self._close_connection(connection)

    def _acquire(self, spec: DatabricksSqlConnectionSpec) -> Any:
        key = spec.cache_key
        now = self._clock()
        with self._lock:
            self._prune_expired_locked(now)
            bucket = self._idle_connections.get(key)
            while bucket:
                idle_connection = bucket.pop()
                if idle_connection.expires_at > now:
                    if not bucket:
                        self._idle_connections.pop(key, None)
                    return idle_connection.connection
                self._close_connection(idle_connection.connection)
            if not bucket:
                self._idle_connections.pop(key, None)

        return self._connection_factory(spec)

    def _release(self, key: tuple[str, ...], connection: Any) -> None:
        if self.idle_ttl_seconds <= 0:
            self._close_connection(connection)
            return

        idle_connection = _IdleDatabricksConnection(
            key=key,
            connection=connection,
            expires_at=self._clock() + self.idle_ttl_seconds,
        )
        with self._lock:
            self._prune_expired_locked(self._clock())
            bucket = self._idle_connections.setdefault(key, [])
            if len(bucket) >= self.max_idle_per_key:
                overflow = bucket.pop(0)
                self._close_connection(overflow.connection)
            bucket.append(idle_connection)

    def _discard(self, connection: Any) -> None:
        self._close_connection(connection)

    def _prune_expired_locked(self, now: float) -> None:
        expired_connections: list[Any] = []
        for key, bucket in list(self._idle_connections.items()):
            live_items = [
                item
                for item in bucket
                if item.expires_at > now
            ]
            expired_connections.extend(
                item.connection
                for item in bucket
                if item.expires_at <= now
            )
            if live_items:
                self._idle_connections[key] = live_items
            else:
                self._idle_connections.pop(key, None)

        for connection in expired_connections:
            self._close_connection(connection)

    @staticmethod
    def _close_connection(connection: Any) -> None:
        close = getattr(connection, "close", None)
        if callable(close):
            close()

    @staticmethod
    def _default_connection_factory(spec: DatabricksSqlConnectionSpec) -> Any:
        from databricks import sql as databricks_sql

        connect_kwargs: dict[str, Any] = {
            "server_hostname": spec.server_hostname,
            "http_path": spec.http_path,
        }
        if spec.access_token:
            connect_kwargs["access_token"] = spec.access_token
        else:
            cfg = Config(
                host=spec.host,
                client_id=spec.client_id,
                client_secret=spec.client_secret,
            )
            connect_kwargs["credentials_provider"] = lambda: cfg.authenticate
        return databricks_sql.connect(**connect_kwargs)
