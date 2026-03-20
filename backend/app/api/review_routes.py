# Breadcrumbs: backend > app > api > review routes
# Purpose: Register audit, approval-history, and operational review endpoints without crowding the main router module.
# Public contract: Exports include_review_routes for audit exports, approval-history exports, and SLA scan APIs.

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, BackgroundTasks, Query, Request

from ..domain.constants import ROLE_ADMIN
from ..services.rrlms_service import RrlmsService
from .response_helpers import export_file_response
from .route_context import RouteContext


def include_review_routes(router: APIRouter, service: RrlmsService, context: RouteContext) -> None:
    @router.get("/review-links/{token}")
    def resolve_review_link(token: str, request: Request) -> dict[str, Any]:
        return service.resolve_review_link(token, context.authenticated_actor(request))

    @router.post("/review-links/{token}/consume")
    def consume_review_link(token: str, request: Request) -> dict[str, Any]:
        return service.consume_review_link(token, context.authenticated_actor(request))

    @router.get("/audit")
    def audit(
        request: Request,
        entity_type: str | None = None,
        actor_id: str | None = None,
    ) -> dict[str, Any]:
        return service.get_audit_log(
            context.actor_with_role(request, ROLE_ADMIN),
            {"entity_type": entity_type, "actor_id": actor_id},
        )

    @router.get("/audit/export")
    def export_audit_log(
        request: Request,
        export_format: str = Query(default="csv", pattern="^(csv|xlsx|pdf)$", alias="format"),
        entity_type: str | None = None,
        actor_id: str | None = None,
    ):
        return export_file_response(
            service.export_audit_log(
                context.actor_with_role(request, ROLE_ADMIN),
                {"entity_type": entity_type, "actor_id": actor_id},
                export_format=export_format,
            )
        )

    @router.get("/audit/stats")
    def audit_stats(request: Request) -> dict[str, Any]:
        return service.get_audit_stats(context.actor_with_role(request, ROLE_ADMIN))

    @router.get("/approval-history")
    def approval_history(request: Request) -> list[dict[str, Any]]:
        return service.get_approval_history(context.actor_with_role(request, ROLE_ADMIN))

    @router.get("/approval-history/export")
    def export_approval_history(
        request: Request,
        search: str | None = None,
        status: str | None = None,
        role: str | None = None,
        export_format: str = Query(default="csv", pattern="^(csv|xlsx|pdf)$", alias="format"),
    ):
        return export_file_response(
            service.export_approval_history(
                context.actor_with_role(request, ROLE_ADMIN),
                {"search": search, "status": status, "role": role},
                export_format=export_format,
            )
        )

    @router.post("/ops/sla-scan")
    def run_sla_scan(request: Request, background_tasks: BackgroundTasks) -> dict[str, Any]:
        result = service.run_sla_scan(context.actor_with_role(request, ROLE_ADMIN))
        background_tasks.add_task(service.dispatch_pending_notifications)
        return result

    @router.post("/ops/approval-automation-run")
    def run_approval_automation(request: Request, background_tasks: BackgroundTasks) -> dict[str, Any]:
        result = service.run_approval_automation(context.actor_with_role(request, ROLE_ADMIN))
        background_tasks.add_task(service.dispatch_pending_notifications)
        return result
