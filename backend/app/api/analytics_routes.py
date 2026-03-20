# Breadcrumbs: backend > app > api > analytics routes
# Purpose: Register analytics and export endpoints without crowding the main router module.
# Public contract: Exports include_analytics_routes for analytics summary, filtered report data, and export downloads.

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, BackgroundTasks, HTTPException, Query, Request

from ..domain.constants import ROLE_MANAGER
from ..schemas.requests import AnalyticsExportRequest
from ..services.rrlms_service import RrlmsService
from .response_helpers import download_response
from .route_context import RouteContext


def include_analytics_routes(router: APIRouter, service: RrlmsService, context: RouteContext) -> None:
    @router.get("/analytics")
    def analytics(request: Request) -> dict[str, Any]:
        return service.get_analytics_summary(context.actor_with_role(request, ROLE_MANAGER))

    @router.get("/analytics/reports")
    def report_analytics(
        request: Request,
        dateRange: str = "last-6-months",
        payor: list[str] = Query(default=[]),
        state: list[str] = Query(default=[]),
        lob: list[str] = Query(default=[]),
        status: list[str] = Query(default=[]),
        regulatoryBody: list[str] = Query(default=[]),
    ) -> dict[str, Any]:
        return service.get_report_analytics(
            context.actor_with_role(request, ROLE_MANAGER),
            {
                "date_range": dateRange,
                "payor": payor,
                "state": state,
                "lob": lob,
                "status": status,
                "regulatory_body": regulatoryBody,
            },
        )

    @router.post("/analytics/exports")
    def create_analytics_export(
        payload: AnalyticsExportRequest,
        request: Request,
        background_tasks: BackgroundTasks,
    ) -> dict[str, Any]:
        job = service.create_export_job(
            context.actor_with_role(request, ROLE_MANAGER),
            payload.model_dump(exclude_none=True),
        )
        background_tasks.add_task(service.dispatch_pending_notifications)
        return job

    @router.get("/analytics/exports/{export_job_id}/download")
    def download_analytics_export(export_job_id: str, request: Request):
        export_download = service.get_export_download(
            export_job_id,
            context.access_granted_actor(request),
        )
        if not export_download:
            raise HTTPException(status_code=404, detail="Export not found")
        artifact = export_download["artifact"]
        return download_response(
            content=export_download["content"],
            media_type=artifact["mime_type"],
            file_name=artifact["file_name"],
        )
