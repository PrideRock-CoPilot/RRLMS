# Breadcrumbs: backend > app > api > config routes
# Purpose: Register admin configuration endpoints without crowding the main router module.
# Public contract: Exports include_config_routes for admin configuration and access-governance APIs.

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, HTTPException, Request

from ..domain.constants import ROLE_ADMIN
from ..schemas.requests import (
    AccessRequestDecisionPayload,
    ApprovalPolicyPayload,
    ConfigDropdownCreatePayload,
    ConfigDropdownDeactivatePayload,
    HolidayCreatePayload,
    NotificationRuleCreatePayload,
    RoleAssignmentCreatePayload,
    RoleScopeCreatePayload,
    SlaProfileCreatePayload,
    UserAgreementCreatePayload,
)
from ..services.rrlms_service import RrlmsService
from .route_context import RouteContext


# Section: admin configuration routes

def include_config_routes(router: APIRouter, service: RrlmsService, context: RouteContext) -> None:
    @router.get("/config")
    def config(request: Request) -> dict[str, Any]:
        return service.get_admin_config(context.actor_with_role(request, ROLE_ADMIN))

    @router.get("/config/runtime-metrics")
    def runtime_metrics(request: Request) -> dict[str, Any]:
        return service.get_runtime_metrics(context.actor_with_role(request, ROLE_ADMIN))

    @router.get("/config/approval-policies")
    def list_approval_policies(request: Request) -> list[dict[str, Any]]:
        return service.list_approval_policies(context.actor_with_role(request, ROLE_ADMIN))

    @router.post("/config/approval-policies")
    def create_approval_policy(
        payload: ApprovalPolicyPayload,
        request: Request,
    ) -> dict[str, Any]:
        record = service.create_approval_policy(
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ADMIN),
        )
        return {"message": "Approval policy created successfully", "record": record}

    @router.put("/config/approval-policies/{policy_id}")
    def update_approval_policy(
        policy_id: str,
        payload: ApprovalPolicyPayload,
        request: Request,
    ) -> dict[str, Any]:
        record = service.update_approval_policy(
            policy_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ADMIN),
        )
        return {"message": "Approval policy updated successfully", "record": record}

    # Section: reference data and role-management routes

    @router.post("/config/dropdowns")
    def create_dropdown_value(
        payload: ConfigDropdownCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        record = service.create_config_value(
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ADMIN),
        )
        return {"message": "Dropdown value created successfully", "record": record}

    @router.put("/config/dropdowns/{config_value_id}/deactivate")
    def deactivate_dropdown_value(
        config_value_id: str,
        payload: ConfigDropdownDeactivatePayload,
        request: Request,
    ) -> dict[str, Any]:
        record = service.end_config_value(
            config_value_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ADMIN),
        )
        if not record:
            raise HTTPException(status_code=404, detail="Dropdown value not found")
        return {"message": "Dropdown value deactivated successfully", "record": record}

    @router.post("/config/holidays")
    def create_holiday(payload: HolidayCreatePayload, request: Request) -> dict[str, Any]:
        record = service.create_holiday(
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ADMIN),
        )
        return {"message": "Holiday created successfully", "record": record}

    @router.post("/config/role-scopes")
    def create_role_scope(payload: RoleScopeCreatePayload, request: Request) -> dict[str, Any]:
        record = service.create_role_scope(
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ADMIN),
        )
        return {"message": "Role scope created successfully", "record": record}

    @router.post("/config/role-assignments")
    def create_role_assignment(
        payload: RoleAssignmentCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        record = service.create_role_assignment(
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ADMIN),
        )
        return {"message": "Role assignment created successfully", "record": record}

    @router.put("/config/role-assignments/{assignment_id}/deactivate")
    def deactivate_role_assignment(assignment_id: str, request: Request) -> dict[str, Any]:
        record = service.deactivate_role_assignment(
            assignment_id,
            context.actor_with_role(request, ROLE_ADMIN),
        )
        if not record:
            raise HTTPException(status_code=404, detail="Role assignment not found")
        return {"message": "Role assignment deactivated successfully", "record": record}

    # Section: review, notification, and export routes

    @router.post("/config/access-requests/{request_id}/review")
    def review_access_request(
        request_id: str,
        payload: AccessRequestDecisionPayload,
        request: Request,
    ) -> dict[str, Any]:
        result = service.review_access_request(
            request_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ADMIN),
        )
        if not result:
            raise HTTPException(status_code=404, detail="Access request not found")
        return {
            "message": "Access request reviewed successfully",
            "accessRequest": result.get("accessRequest"),
            "roleAssignment": result.get("roleAssignment"),
        }

    @router.post("/config/user-agreements")
    def create_user_agreement(
        payload: UserAgreementCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        record = service.create_user_agreement(
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ADMIN),
        )
        return {"message": "User agreement created successfully", "record": record}

    @router.post("/config/notification-rules")
    def create_notification_rule(
        payload: NotificationRuleCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        record = service.create_notification_rule(
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ADMIN),
        )
        return {"message": "Notification rule created successfully", "record": record}

    @router.post("/config/sla-profiles")
    def create_sla_profile(payload: SlaProfileCreatePayload, request: Request) -> dict[str, Any]:
        record = service.create_sla_profile(
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ADMIN),
        )
        return {"message": "SLA profile created successfully", "record": record}

    @router.put("/config/export-jobs/{export_job_id}/archive")
    def archive_export_job(export_job_id: str, request: Request) -> dict[str, Any]:
        record = service.archive_export_job(
            export_job_id,
            context.actor_with_role(request, ROLE_ADMIN),
        )
        if not record:
            raise HTTPException(status_code=404, detail="Export job not found")
        return {"message": "Export job archived successfully", "record": record}
