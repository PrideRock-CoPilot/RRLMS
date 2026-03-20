# Breadcrumbs: backend > app > api > genie routes
# Purpose: Register Genie conversation endpoints without crowding the main router module.
# Public contract: Exports include_genie_routes for Genie shell, conversation, and message APIs.

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Query, Request

from ..schemas.requests import GenieMessageCreatePayload
from ..services.rrlms_service import RrlmsService
from .route_context import RouteContext


def include_genie_routes(router: APIRouter, service: RrlmsService, context: RouteContext) -> None:
    @router.get("/genie")
    def get_genie_shell_state(request: Request) -> dict[str, Any]:
        return service.get_genie_shell_state(context.access_granted_actor(request))

    @router.get("/genie/conversations")
    def list_genie_conversations(
        request: Request,
        page_size: int = Query(default=12, ge=1, le=50),
    ) -> dict[str, Any]:
        return service.list_genie_conversations(
            context.access_granted_actor(request),
            page_size=page_size,
        )

    @router.get("/genie/conversations/{conversation_id}/messages")
    def list_genie_messages(conversation_id: str, request: Request) -> dict[str, Any]:
        return service.list_genie_messages(
            context.access_granted_actor(request),
            conversation_id,
        )

    @router.post("/genie/conversations")
    def start_genie_conversation(
        payload: GenieMessageCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        return service.start_genie_conversation(
            context.access_granted_actor(request),
            payload.content,
        )

    @router.post("/genie/conversations/{conversation_id}/messages")
    def create_genie_message(
        conversation_id: str,
        payload: GenieMessageCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        return service.create_genie_message(
            context.access_granted_actor(request),
            conversation_id,
            payload.content,
        )
