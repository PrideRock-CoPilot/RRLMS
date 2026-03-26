# Breadcrumbs: backend > app > api > review routes
# Purpose: Register audit, approval-history, and operational review endpoints without crowding the main router module.
# Public contract: Exports include_review_routes for audit exports, approval-history exports, and SLA scan APIs.

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, BackgroundTasks, HTTPException, Query, Request
from fastapi.responses import FileResponse, RedirectResponse
from pathlib import Path

from ..domain.constants import ROLE_ADMIN, ROLE_MANAGER
from ..services.rrlms_service import RrlmsService
from .response_helpers import export_file_response
from .route_context import RouteContext


def include_review_routes(router: APIRouter, service: RrlmsService, context: RouteContext) -> None:
    def _accepts_html(request: Request) -> bool:
        accept = request.headers.get("accept", "").lower()
        return "text/html" in accept or accept in {"*/*", ""}

    def _frontend_index_or_none() -> Path | None:
        # Only used for browser UX: return the SPA so React can show the correct 404/access-denied view.
        if not getattr(service.settings, "serve_frontend", False):
            return None
        index_path = service.settings.frontend_dist_dir / "index.html"
        if index_path.exists() and index_path.is_file():
            return index_path
        return None

    def _serve_spa_404() -> FileResponse | None:
        index_path = _frontend_index_or_none()
        if index_path is None:
            return None
        # Status code matters for monitoring/logging; React will still render the NotFound page for this path.
        return FileResponse(index_path, media_type="text/html", status_code=404)

    @router.get("/review-links/{token}")
    def resolve_review_link(token: str, request: Request) -> dict[str, Any]:
        try:
            actor = context.access_granted_actor(request)
            result = service.resolve_review_link(token, actor)
            # Browser UX: token links should behave like real navigation, not JSON responses.
            if _accepts_html(request):
                return RedirectResponse(result["context_path"], status_code=302)
            return result
        except HTTPException as exc:
            if _accepts_html(request):
                if exc.status_code == 404:
                    response = _serve_spa_404()
                    if response is not None:
                        return response
                if exc.status_code in {401, 403}:
                    # Closed-by-default UX: show the normal SPA access request flow.
                    return RedirectResponse("/", status_code=302)
            raise

    @router.post("/review-links/{token}/consume")
    def consume_review_link(token: str, request: Request) -> dict[str, Any]:
        return service.consume_review_link(token, context.access_granted_actor(request))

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
        return service.get_approval_history(context.actor_with_role(request, ROLE_MANAGER))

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
                context.actor_with_role(request, ROLE_MANAGER),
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

    @router.post("/ops/background-automation-run")
    def run_background_automation(request: Request) -> dict[str, Any]:
        context.actor_with_role(request, ROLE_ADMIN)
        return service.run_background_automation()
