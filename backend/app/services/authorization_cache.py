# Breadcrumbs: backend > app > services > authorization cache
# Purpose: Hold short-lived authorization role data so repeated requests reuse repository reads safely.
# Public contract: Exports the cache container used by the authorization service.
from __future__ import annotations

from threading import RLock
from time import monotonic
from typing import Any

from ..lib.auth_models import RoleScope


class AuthorizationCache:
    def __init__(self, ttl_seconds: int):
        self._ttl_seconds = max(0, ttl_seconds)
        self._lock = RLock()
        self._role_scope_cache: tuple[float, tuple[RoleScope, ...]] | None = None
        self._role_assignment_cache: tuple[float, tuple[dict[str, Any], ...]] | None = None

    def invalidate(self) -> None:
        with self._lock:
            self._role_scope_cache = None
            self._role_assignment_cache = None

    def get_role_scopes(self) -> tuple[RoleScope, ...] | None:
        return self._read_cache("role_scopes")

    def set_role_scopes(self, scopes: tuple[RoleScope, ...]) -> None:
        self._write_cache("role_scopes", scopes)

    def get_role_assignment_rows(self) -> tuple[dict[str, Any], ...] | None:
        return self._read_cache("role_assignments")

    def set_role_assignment_rows(self, rows: tuple[dict[str, Any], ...]) -> None:
        self._write_cache("role_assignments", rows)

    def _read_cache(self, cache_name: str) -> Any:
        if self._ttl_seconds <= 0:
            return None

        now = monotonic()
        with self._lock:
            entry = self._role_scope_cache if cache_name == "role_scopes" else self._role_assignment_cache
            if entry and entry[0] > now:
                return entry[1]
            if cache_name == "role_scopes":
                self._role_scope_cache = None
            else:
                self._role_assignment_cache = None
        return None

    def _write_cache(self, cache_name: str, value: Any) -> None:
        if self._ttl_seconds <= 0:
            return

        entry = (monotonic() + self._ttl_seconds, value)
        with self._lock:
            if cache_name == "role_scopes":
                self._role_scope_cache = entry
                return
            self._role_assignment_cache = entry
