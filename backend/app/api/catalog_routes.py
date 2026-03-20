# Breadcrumbs: backend > app > api > catalog routes
# Purpose: Register dashboard and report-catalog endpoints without crowding the main router module.
# Public contract: Exports include_catalog_routes for catalog and dashboard API route registration.

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, BackgroundTasks, HTTPException, Request

from ..domain.constants import ROLE_ADMIN, ROLE_ANALYST
from ..schemas.requests import ActivationPayload, CatalogEntryPayload, SubmissionCreatePayload
from ..services.rrlms_service import RrlmsService
from .route_context import RouteContext


def include_catalog_routes(router: APIRouter, service: RrlmsService, context: RouteContext) -> None:
    @router.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok", "message": "RRLMS API is running"}

    @router.get("/dashboard")
    def dashboard(request: Request) -> dict[str, Any]:
        return service.get_dashboard(context.access_granted_actor(request))

    @router.get("/catalog")
    def list_catalog(request: Request) -> list[dict[str, Any]]:
        return service.list_reports(context.actor_with_role(request, ROLE_ANALYST))

    @router.get("/catalog/form-config")
    def get_catalog_form_config(request: Request) -> dict[str, Any]:
        return service.get_report_form_config(context.actor_with_role(request, ROLE_ADMIN))

    @router.get("/catalog/{report_id}")
    def get_catalog_item(report_id: str, request: Request) -> dict[str, Any]:
        report = service.get_report(report_id, context.actor_with_role(request, ROLE_ANALYST))
        if not report:
            raise HTTPException(status_code=404, detail="Catalog entry not found")
        return report

    @router.get("/catalog/{report_id}/editor")
    def get_catalog_editor(report_id: str, request: Request) -> dict[str, Any]:
        report = service.get_report_editor(report_id, context.actor_with_role(request, ROLE_ADMIN))
        if not report:
            raise HTTPException(status_code=404, detail="Catalog entry not found")
        return report

    @router.post("/catalog")
    def create_catalog_item(payload: CatalogEntryPayload, request: Request) -> dict[str, Any]:
        report = service.save_report(
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ADMIN),
        )
        return {"id": report["id"], "message": "Catalog entry created successfully", "report": report}

    @router.put("/catalog/{report_id}")
    def update_catalog_item(
        report_id: str,
        payload: CatalogEntryPayload,
        request: Request,
    ) -> dict[str, Any]:
        report = service.save_report(
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ADMIN),
            report_id=report_id,
        )
        return {"message": "Catalog entry updated successfully", "report": report}

    @router.put("/catalog/{report_id}/activation")
    def set_catalog_activation(
        report_id: str,
        payload: ActivationPayload,
        request: Request,
    ) -> dict[str, Any]:
        report = service.set_report_active(
            report_id,
            payload.active,
            context.actor_with_role(request, ROLE_ADMIN),
        )
        if not report:
            raise HTTPException(status_code=404, detail="Catalog entry not found")
        return {"message": "Catalog entry updated successfully", "report": report}

    @router.post("/catalog/{report_id}/submissions")
    def start_submission(
        report_id: str,
        payload: SubmissionCreatePayload,
        request: Request,
        background_tasks: BackgroundTasks,
    ) -> dict[str, Any]:
        submission = service.start_submission(
            report_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if not submission:
            raise HTTPException(status_code=404, detail="Catalog entry not found")
        background_tasks.add_task(service.dispatch_pending_notifications)
        return {
            "id": submission["submission"]["id"],
            "message": "Submission created successfully",
            "submission": submission,
        }
