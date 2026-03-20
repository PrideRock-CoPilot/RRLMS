# Breadcrumbs: backend > app > api > route context
# Purpose: Provide shared request-to-actor helpers for the split API route modules.
# Public contract: Exports RouteContext for consistent auth and role checks inside route registration modules.

from __future__ import annotations

from dataclasses import dataclass

from fastapi import Request

from ..services.rrlms_service import RrlmsService


@dataclass(frozen=True)
class RouteContext:
    service: RrlmsService

    def current_actor(self, request: Request):
        return self.service.resolve_actor(request)

    def authenticated_actor(self, request: Request):
        actor = self.current_actor(request)
        self.service.require_authenticated_user(actor)
        return actor

    def access_granted_actor(self, request: Request):
        actor = self.current_actor(request)
        self.service.require_access_granted(actor)
        return actor

    def actor_with_role(self, request: Request, minimum_role: str):
        actor = self.current_actor(request)
        self.service.require_minimum_role(actor, minimum_role)
        return actor
