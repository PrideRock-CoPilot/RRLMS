from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache

from databricks.sdk import WorkspaceClient

from ..config import Settings


@dataclass(frozen=True)
class DirectoryUser:
    id: str
    display_name: str
    email: str
    user_name: str
    active: bool
    groups: tuple[str, ...] = ()


@dataclass(frozen=True)
class DirectoryGroup:
    id: str
    display_name: str


class IdentityDirectory:
    def __init__(self, settings: Settings):
        self.settings = settings

    @lru_cache(maxsize=1)
    def _client(self) -> WorkspaceClient | None:
        try:
            return WorkspaceClient()
        except Exception:
            return None

    def get_user_by_email(
        self,
        email: str,
        *,
        fallback_name: str | None = None,
    ) -> DirectoryUser | None:
        client = self._client()
        if client is None:
            return self._fallback_user(email, fallback_name=fallback_name)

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
            return self._fallback_user(email, fallback_name=fallback_name)

        if not users:
            return self._fallback_user(email, fallback_name=fallback_name)

        return self._map_user(users[0], fallback_name=fallback_name)

    def list_users(self, *, limit: int = 100) -> list[DirectoryUser]:
        client = self._client()
        if client is None:
            return []

        try:
            users = list(
                client.users.list(
                    count=limit,
                    attributes="id,displayName,userName,emails,active,groups",
                )
            )
        except Exception:
            return []

        return [
            self._map_user(user)
            for user in users
            if self._map_user(user) is not None
        ]

    def list_groups(self, *, limit: int = 100) -> list[DirectoryGroup]:
        client = self._client()
        if client is None:
            return []

        try:
            groups = list(client.groups.list(count=limit, attributes="id,displayName"))
        except Exception:
            return []

        results: list[DirectoryGroup] = []
        for group in groups:
            group_id = getattr(group, "id", None) or ""
            display_name = getattr(group, "display_name", None) or ""
            if not group_id or not display_name:
                continue
            results.append(DirectoryGroup(id=str(group_id), display_name=str(display_name)))
        return results

    def _fallback_user(self, email: str, *, fallback_name: str | None = None) -> DirectoryUser:
        display_name = fallback_name or email.split("@")[0].replace(".", " ").replace("_", " ").title()
        return DirectoryUser(
            id=email.lower(),
            display_name=display_name,
            email=email,
            user_name=email,
            active=True,
            groups=(),
        )

    def _map_user(self, user: object, *, fallback_name: str | None = None) -> DirectoryUser | None:
        user_id = getattr(user, "id", None)
        user_name = getattr(user, "user_name", None)
        display_name = getattr(user, "display_name", None)
        emails = getattr(user, "emails", None) or []
        email_value = ""
        if emails:
            first_email = emails[0]
            email_value = str(getattr(first_email, "value", "") or "")
        email = email_value or str(user_name or "")
        if not user_id or not email:
            return None

        groups = tuple(
            sorted(
                {
                    str(getattr(group, "display", "") or getattr(group, "display_name", "") or "").strip()
                    for group in (getattr(user, "groups", None) or [])
                    if str(getattr(group, "display", "") or getattr(group, "display_name", "") or "").strip()
                }
            )
        )

        return DirectoryUser(
            id=str(user_id),
            display_name=str(display_name or fallback_name or email),
            email=email,
            user_name=str(user_name or email),
            active=bool(getattr(user, "active", True)),
            groups=groups,
        )