# Breadcrumbs: backend > app > lib > config cache
# Purpose: Provide a lightweight TTL cache for read-heavy backend reference data.
# Public contract: Exports ConfigDataCache used by services to avoid redundant DB reads for stable config.
from __future__ import annotations

from threading import RLock
from time import monotonic
from typing import Any, Callable, TypeVar

T = TypeVar("T")


class ConfigDataCache:
    """Thread-safe in-process TTL cache for backend reference data.

    Intended for data that changes infrequently (admin config, dropdown
    values, SLA profiles, holidays) but is read on many requests.
    Writes to the underlying config tables should call ``invalidate()``
    so the next read fetches fresh data.
    """

    def __init__(self, ttl_seconds: int = 120):
        self._ttl_seconds = max(0, ttl_seconds)
        self._lock = RLock()
        self._entries: dict[str, tuple[float, Any]] = {}

    def get_or_load(self, key: str, loader: Callable[[], T]) -> T:
        """Return cached value for *key*, or call *loader* to populate it."""
        if self._ttl_seconds <= 0:
            return loader()

        now = monotonic()
        with self._lock:
            entry = self._entries.get(key)
            if entry is not None and entry[0] > now:
                return entry[1]

        value = loader()

        with self._lock:
            self._entries[key] = (monotonic() + self._ttl_seconds, value)

        return value

    def invalidate(self, key: str | None = None) -> None:
        """Drop one key or all entries so the next read goes to the DB."""
        with self._lock:
            if key is None:
                self._entries.clear()
            else:
                self._entries.pop(key, None)

    @property
    def size(self) -> int:
        with self._lock:
            return len(self._entries)


__all__ = ["ConfigDataCache"]
