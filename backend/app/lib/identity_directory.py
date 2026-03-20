# Breadcrumbs: backend > app > lib > identity directory
# Purpose: Provide the shared identity directory service without keeping models and mapping helpers in one file.
# Public contract: Exports IdentityDirectory, DirectoryUser, and DirectoryGroup for backend identity lookups.
from __future__ import annotations

from functools import lru_cache
from threading import RLock
from time import monotonic

from databricks.sdk import WorkspaceClient

from ..config import Settings
from .databricks_runtime import resolve_app_databricks_credentials
from .identity_directory_models import (
    CachedDirectoryValue,
    DirectoryGroup,
    DirectoryUser,
    build_fallback_user,
    map_directory_group,
    map_directory_user,
)


# Section: module implementation

class IdentityDirectory:
    def __init__(self, settings: Settings):
        self.settings = settings
        self._cache_ttl_seconds = max(0, settings.identity_cache_ttl_seconds)
        self._cache_lock = RLock()
        self._user_cache: dict[str, CachedDirectoryValue] = {}
        self._user_list_cache: dict[int, CachedDirectoryValue] = {}
        self._group_list_cache: dict[int, CachedDirectoryValue] = {}

    @lru_cache(maxsize=1)
    def _client(self) -> WorkspaceClient | None:
        try:
            return resolve_app_databricks_credentials(self.settings).build_workspace_client()
        except Exception:
            return None

    def invalidate_cache(self) -> None:
        with self._cache_lock:
            self._user_cache.clear()
            self._user_list_cache.clear()
            self._group_list_cache.clear()

    def get_user_by_email(
        self,
        email: str,
        *,
        fallback_name: str | None = None,
    ) -> DirectoryUser | None:
        cache_key = email.strip().lower()
        cached_user = self._get_cached(self._user_cache, cache_key)
        if isinstance(cached_user, DirectoryUser):
            return cached_user

        client = self._client()
        if client is None:
            return self._cache_user(cache_key, build_fallback_user(email, fallback_name=fallback_name))

        escaped_email = email.replace('"', '\\"')
        try:
            users = list(
                client.users.list(
                    filter=f'userName eq "{escaped_email}"',
                    count=1,
                    attributes="id,displayName,userName,emails,active,groups",
                )
            )
        except Exception:
            return self._cache_user(cache_key, build_fallback_user(email, fallback_name=fallback_name))

        if not users:
            return self._cache_user(cache_key, build_fallback_user(email, fallback_name=fallback_name))
        return self._cache_user(cache_key, map_directory_user(users[0], fallback_name=fallback_name))

    def list_users(self, *, limit: int = 100) -> list[DirectoryUser]:
        cached_users = self._get_cached(self._user_list_cache, limit)
        if isinstance(cached_users, tuple):
            return list(cached_users)

        client = self._client()
        if client is None:
            self._set_cached(self._user_list_cache, limit, tuple())
            return []

        try:
            users = list(client.users.list(count=limit, attributes="id,displayName,userName,emails,active,groups"))
        except Exception:
            self._set_cached(self._user_list_cache, limit, tuple())
            return []

        results = [mapped for user in users if (mapped := map_directory_user(user)) is not None]
        self._set_cached(self._user_list_cache, limit, tuple(results))
        return results

    def list_groups(self, *, limit: int = 100) -> list[DirectoryGroup]:
        cached_groups = self._get_cached(self._group_list_cache, limit)
        if isinstance(cached_groups, tuple):
            return list(cached_groups)

        client = self._client()
        if client is None:
            self._set_cached(self._group_list_cache, limit, tuple())
            return []

        try:
            groups = list(client.groups.list(count=limit, attributes="id,displayName"))
        except Exception:
            self._set_cached(self._group_list_cache, limit, tuple())
            return []

        results = [mapped for group in groups if (mapped := map_directory_group(group)) is not None]
        self._set_cached(self._group_list_cache, limit, tuple(results))
        return results

    def _cache_user(self, cache_key: str, user: DirectoryUser | None) -> DirectoryUser | None:
        if user is not None:
            self._set_cached(self._user_cache, cache_key, user)
        return user

    def _get_cached(
        self,
        cache: dict[object, CachedDirectoryValue],
        key: object,
    ) -> object | None:
        if self._cache_ttl_seconds <= 0:
            return None
        now = monotonic()
        with self._cache_lock:
            cached = cache.get(key)
            if cached is None:
                return None
            if cached.expires_at <= now:
                cache.pop(key, None)
                return None
            return cached.value

    def _set_cached(
        self,
        cache: dict[object, CachedDirectoryValue],
        key: object,
        value: object,
    ) -> None:
        if self._cache_ttl_seconds <= 0:
            return
        with self._cache_lock:
            cache[key] = CachedDirectoryValue(
                value=value,
                expires_at=monotonic() + self._cache_ttl_seconds,
            )
