# Breadcrumbs: backend > app > api > request routes
# Purpose: Register request-intake endpoints without crowding the main router module.
# Public contract: Exports include_request_routes for ad hoc requests, report change requests, and correspondence APIs.

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, HTTPException, Request

from ..domain.constants import ROLE_ANALYST
from ..schemas.requests import (
    AdHocRequestActionPayload,
    AdHocRequestCreatePayload,
    ReportChangeRequestActionPayload,
    ReportChangeRequestCreatePayload,
    RequestCorrespondenceCreatePayload,
)
from ..services.rrlms_service import RrlmsService
from .route_context import RouteContext


def include_request_routes(router: APIRouter, service: RrlmsService, context: RouteContext) -> None:
    @router.get("/requests/form-config")
    def get_request_form_config(request: Request) -> dict[str, Any]:
        return service.get_request_form_config(context.actor_with_role(request, ROLE_ANALYST))

    @router.get("/requests/adhoc")
    def list_adhoc_requests(request: Request) -> list[dict[str, Any]]:
        return service.list_adhoc_requests(context.actor_with_role(request, ROLE_ANALYST))

    @router.post("/requests/adhoc")
    def create_adhoc_request(
        payload: AdHocRequestCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        return service.create_adhoc_request(
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )

    @router.get("/requests/adhoc/{request_id}")
    def get_adhoc_request_detail(request_id: str, request: Request) -> dict[str, Any]:
        detail = service.get_adhoc_request_detail(
            request_id,
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if detail is None:
            raise HTTPException(status_code=404, detail="Ad hoc request not found")
        return detail

    @router.post("/requests/adhoc/{request_id}/actions")
    def apply_adhoc_request_action(
        request_id: str,
        payload: AdHocRequestActionPayload,
        request: Request,
    ) -> dict[str, Any]:
        detail = service.apply_adhoc_request_action(
            request_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if detail is None:
            raise HTTPException(status_code=404, detail="Ad hoc request not found")
        return detail

    @router.get("/requests/adhoc/{request_id}/correspondence")
    def get_adhoc_request_correspondence(request_id: str, request: Request) -> list[dict[str, Any]]:
        detail = service.get_adhoc_request_detail(
            request_id,
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if detail is None:
            raise HTTPException(status_code=404, detail="Ad hoc request not found")
        return detail.get("correspondence", [])

    @router.post("/requests/adhoc/{request_id}/correspondence")
    def add_adhoc_request_correspondence(
        request_id: str,
        payload: RequestCorrespondenceCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        detail = service.add_adhoc_request_correspondence(
            request_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if detail is None:
            raise HTTPException(status_code=404, detail="Ad hoc request not found")
        return detail

    @router.get("/requests/report-changes")
    def list_report_change_requests(request: Request) -> list[dict[str, Any]]:
        return service.list_report_change_requests(context.actor_with_role(request, ROLE_ANALYST))

    @router.post("/requests/report-changes")
    def create_report_change_request(
        payload: ReportChangeRequestCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        return service.create_report_change_request(
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )

    @router.get("/requests/report-changes/{request_id}")
    def get_report_change_request_detail(request_id: str, request: Request) -> dict[str, Any]:
        detail = service.get_report_change_request_detail(
            request_id,
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if detail is None:
            raise HTTPException(status_code=404, detail="Report change request not found")
        return detail

    @router.post("/requests/report-changes/{request_id}/actions")
    def apply_report_change_request_action(
        request_id: str,
        payload: ReportChangeRequestActionPayload,
        request: Request,
    ) -> dict[str, Any]:
        detail = service.apply_report_change_request_action(
            request_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if detail is None:
            raise HTTPException(status_code=404, detail="Report change request not found")
        return detail

    @router.get("/requests/report-changes/{request_id}/correspondence")
    def get_report_change_request_correspondence(request_id: str, request: Request) -> list[dict[str, Any]]:
        detail = service.get_report_change_request_detail(
            request_id,
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if detail is None:
            raise HTTPException(status_code=404, detail="Report change request not found")
        return detail.get("correspondence", [])

    @router.post("/requests/report-changes/{request_id}/correspondence")
    def add_report_change_request_correspondence(
        request_id: str,
        payload: RequestCorrespondenceCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        detail = service.add_report_change_request_correspondence(
            request_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if detail is None:
            raise HTTPException(status_code=404, detail="Report change request not found")
        return detail
