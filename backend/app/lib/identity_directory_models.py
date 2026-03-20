# Breadcrumbs: backend > app > lib > identity directory models
# Purpose: Define identity directory records and mapping helpers outside the main directory service module.
# Public contract: Exports directory models and mapping helpers consumed by the shared identity directory service.

from __future__ import annotations

from dataclasses import dataclass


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


@dataclass(frozen=True)
class CachedDirectoryValue:
    value: object
    expires_at: float


def build_fallback_user(email: str, *, fallback_name: str | None = None) -> DirectoryUser:
    display_name = fallback_name or email.split("@")[0].replace(".", " ").replace("_", " ").title()
    return DirectoryUser(
        id=email.lower(),
        display_name=display_name,
        email=email,
        user_name=email,
        active=True,
        groups=(),
    )


def map_directory_user(user: object, *, fallback_name: str | None = None) -> DirectoryUser | None:
    user_id = getattr(user, "id", None)
    user_name = getattr(user, "user_name", None)
    display_name = getattr(user, "display_name", None)
    emails = getattr(user, "emails", None) or []
    email_value = str(getattr(emails[0], "value", "") or "") if emails else ""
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


def map_directory_group(group: object) -> DirectoryGroup | None:
    group_id = getattr(group, "id", None) or ""
    display_name = getattr(group, "display_name", None) or ""
    if not group_id or not display_name:
        return None
    return DirectoryGroup(id=str(group_id), display_name=str(display_name))
