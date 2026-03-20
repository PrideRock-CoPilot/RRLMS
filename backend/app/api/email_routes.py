# Breadcrumbs: backend > app > api > email routes
# Purpose: Register email-template endpoints without crowding the main router module.
# Public contract: Exports include_email_routes for email-template listing and mutation APIs.

from __future__ import annotations

from fastapi import APIRouter, HTTPException, Request

from ..domain.constants import ROLE_ADMIN
from ..schemas.requests import EmailTemplatePayload
from ..services.rrlms_service import RrlmsService
from .route_context import RouteContext


def include_email_routes(router: APIRouter, service: RrlmsService, context: RouteContext) -> None:
    @router.get("/email-templates")
    def email_templates(request: Request) -> list[dict[str, object]]:
        return service.list_email_templates(context.actor_with_role(request, ROLE_ADMIN))

    @router.post("/email-templates")
    def create_email_template(payload: EmailTemplatePayload, request: Request) -> dict[str, object]:
        return service.save_email_template(
            None,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ADMIN),
        )

    @router.put("/email-templates/{template_id}")
    def update_email_template(
        template_id: str,
        payload: EmailTemplatePayload,
        request: Request,
    ) -> dict[str, object]:
        return service.save_email_template(
            template_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ADMIN),
        )

    @router.put("/email-templates/{template_id}/default")
    def set_default_email_template(template_id: str, request: Request) -> dict[str, str]:
        service.set_default_email_template(template_id, context.actor_with_role(request, ROLE_ADMIN))
        return {"message": "Default email template updated"}

    @router.delete("/email-templates/{template_id}")
    def delete_email_template(template_id: str, request: Request) -> dict[str, str]:
        try:
            deleted = service.deactivate_email_template(
                template_id,
                context.actor_with_role(request, ROLE_ADMIN),
            )
        except ValueError as error:
            raise HTTPException(status_code=400, detail=str(error)) from error
        if not deleted:
            raise HTTPException(status_code=404, detail="Email template not found")
        return {"message": "Email template deleted successfully"}
