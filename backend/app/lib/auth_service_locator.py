# Breadcrumbs: backend > app > lib > auth service locator
# Purpose: Centralize lazy authorization-service construction for request actor lookup.
# Public contract: Exports helpers that resolve ActorContext from a FastAPI request.
from __future__ import annotations

from functools import lru_cache
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from fastapi import Request

from ..config import Settings
from .auth_models import ActorContext


@lru_cache(maxsize=1)
def _get_authorization_service(settings: Settings):
    from ..lib.identity_directory import IdentityDirectory
    from ..repositories.rrlms_repository import RrlmsRepository
    from ..services.authorization_service import AuthorizationService

    return AuthorizationService(
        RrlmsRepository(settings),
        settings,
        IdentityDirectory(settings),
    )


def get_actor_context(request: Request, settings: Settings) -> ActorContext:
    return _get_authorization_service(settings).resolve_actor(request)
