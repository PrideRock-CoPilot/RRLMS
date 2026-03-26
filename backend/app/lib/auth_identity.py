# Breadcrumbs: backend > app > lib > auth identity
# Purpose: Derive the current request identity from forwarded Databricks headers and local dev settings.
# Public contract: Exports request identity extraction helpers for the authorization layer.
from __future__ import annotations

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from fastapi import Request

from ..config import Settings
from .auth_models import RequestIdentity


# Section: forwarded header constants

USER_TOKEN_HEADER = "x-forwarded-access-token"
AUTH_MODE_USER = "user"
AUTH_MODE_ANONYMOUS = "anonymous"
AUTH_MODE_APP = "app"
USER_NAME_HEADERS = (
    "x-forwarded-preferred-username",
    "x-forwarded-user",
    "x-forwarded-email",
)
USER_EMAIL_HEADERS = (
    "x-forwarded-email",
    "x-forwarded-user",
    "x-forwarded-preferred-username",
)


def extract_request_identity(request: Request, settings: Settings) -> RequestIdentity:
    use_local_fake_user = (
        settings.data_backend == "sqlite"
        and settings.local_dev_auth_mode == "fake-user"
    )
    use_local_system_actor = (
        settings.data_backend == "sqlite"
        and settings.local_dev_auth_mode == "bypass"
    )

    if use_local_system_actor and not settings.use_databricks_user_auth:
        return RequestIdentity(
            actor_id=settings.system_actor_email.lower(),
            actor_name=settings.system_actor_name,
            actor_email=settings.system_actor_email,
            user_token=None,
            auth_mode=AUTH_MODE_APP,
        )

    user_token = _resolve_user_token(request, settings, use_local_fake_user)
    actor_email = _first_header(request, USER_EMAIL_HEADERS)
    if not actor_email and use_local_fake_user:
        actor_email = settings.local_dev_user_email

    actor_name = _first_header(request, USER_NAME_HEADERS)
    if not actor_name and use_local_fake_user:
        actor_name = settings.local_dev_user_name
    if not actor_name:
        actor_name = _fallback_actor_name(actor_email)

    if not _is_authenticated_user_identity(
        actor_email=actor_email,
        user_token=user_token,
        settings=settings,
    ):
        return RequestIdentity(
            actor_id="",
            actor_name=actor_name,
            actor_email=actor_email or "",
            user_token=None,
            auth_mode=AUTH_MODE_ANONYMOUS,
        )

    return RequestIdentity(
        actor_id=actor_email.lower(),
        actor_name=actor_name,
        actor_email=actor_email,
        user_token=user_token,
        auth_mode=AUTH_MODE_USER,
    )


def _is_authenticated_user_identity(
    *,
    actor_email: str | None,
    user_token: str | None,
    settings: Settings,
) -> bool:
    if not actor_email:
        return False
    if user_token:
        return True
    return settings.data_backend == "databricks" and settings.sql_auth_mode == "app"


def _resolve_user_token(
    request: Request,
    settings: Settings,
    use_local_fake_user: bool,
) -> str | None:
    if not settings.use_databricks_user_auth:
        return None

    forwarded_token = request.headers.get(USER_TOKEN_HEADER)
    if forwarded_token:
        return forwarded_token.strip()
    if use_local_fake_user:
        return settings.local_dev_user_token.strip() or None
    return None


def _fallback_actor_name(actor_email: str | None) -> str:
    if not actor_email:
        return "Databricks User"
    return actor_email.split("@")[0].replace(".", " ").replace("_", " ").title()


def _first_header(request: Request, header_names: tuple[str, ...]) -> str | None:
    for header_name in header_names:
        value = request.headers.get(header_name)
        if value:
            return value.strip()
    return None
