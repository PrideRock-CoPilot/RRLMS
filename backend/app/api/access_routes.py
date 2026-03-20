# Breadcrumbs: backend > app > api > access routes
# Purpose: Register access-request and agreement endpoints without crowding the main router module.
# Public contract: Exports include_access_routes for access snapshot, agreement, and request APIs.

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, HTTPException, Request

from ..schemas.requests import AccessRequestCreatePayload
from ..services.rrlms_service import RrlmsService
from .route_context import RouteContext


def include_access_routes(router: APIRouter, service: RrlmsService, context: RouteContext) -> None:
    @router.get("/me/access")
    def get_current_access(request: Request) -> dict[str, Any]:
        return service.get_current_access_snapshot(context.current_actor(request))

    @router.get("/me/agreements")
    def list_current_user_agreements(request: Request) -> list[dict[str, Any]]:
        return service.list_current_user_agreements(context.authenticated_actor(request))

    @router.post("/access-requests")
    def submit_access_request(
        payload: AccessRequestCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        actor = context.authenticated_actor(request)
        record = service.submit_access_request(payload.model_dump(exclude_none=True), actor)
        return {"message": "Access request submitted successfully", "record": record}

    @router.post("/me/agreements/{agreement_id}/accept")
    def accept_user_agreement(agreement_id: str, request: Request) -> dict[str, Any]:
        record = service.accept_user_agreement(
            agreement_id,
            request,
            context.authenticated_actor(request),
        )
        if not record:
            raise HTTPException(status_code=404, detail="Agreement not found")
        return {"message": "Agreement accepted successfully", "record": record}
