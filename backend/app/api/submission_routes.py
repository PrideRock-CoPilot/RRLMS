# Breadcrumbs: backend > app > api > submission routes
# Purpose: Register submission workflow endpoints without crowding the main router module.
# Public contract: Exports include_submission_routes for submission detail, mutation, and approval APIs.

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, BackgroundTasks, HTTPException, Request

from ..domain.constants import ROLE_ANALYST, ROLE_MANAGER
from ..schemas.requests import (
    SubmissionActionPayload,
    SubmissionApprovalActionPayload,
    SubmissionApprovalDelegatePayload,
    SubmissionArtifactCreatePayload,
    SubmissionCommentCreatePayload,
    SubmissionTaskCreatePayload,
    SubmissionTaskUpdatePayload,
)
from ..services.rrlms_service import RrlmsService
from .route_context import RouteContext


def include_submission_routes(router: APIRouter, service: RrlmsService, context: RouteContext) -> None:
    @router.get("/submissions")
    def list_submissions(
        request: Request,
        payor: str | None = None,
        state: str | None = None,
        lob: str | None = None,
        status: str | None = None,
        regulatoryBody: str | None = None,
        workflowState: str | None = None,
        reportId: str | None = None,
    ) -> list[dict[str, Any]]:
        return service.list_submissions(
            context.actor_with_role(request, ROLE_ANALYST),
            {
                "payor": payor,
                "state": state,
                "lob": lob,
                "status": status,
                "regulatoryBody": regulatoryBody,
                "workflowState": workflowState,
                "reportId": reportId,
            },
        )

    @router.get("/submissions/{submission_id}")
    def get_submission_detail(submission_id: str, request: Request) -> dict[str, Any]:
        detail = service.get_submission_detail(
            submission_id,
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Submission not found")
        return detail

    @router.get("/submissions/{submission_id}/approval-groups")
    def get_submission_approval_groups(submission_id: str, request: Request) -> list[dict[str, Any]]:
        return service.get_submission_approval_groups(
            submission_id,
            context.actor_with_role(request, ROLE_ANALYST),
        )

    @router.get("/approvals/pending")
    def list_pending_approvals(request: Request) -> list[dict[str, Any]]:
        return service.list_pending_approvals(context.actor_with_role(request, ROLE_ANALYST))

    @router.post("/submissions/{submission_id}/tasks")
    def add_submission_task(
        submission_id: str,
        payload: SubmissionTaskCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        detail = service.add_submission_task(
            submission_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Submission not found")
        return detail

    @router.put("/submissions/{submission_id}/tasks/{task_id}")
    def update_submission_task(
        submission_id: str,
        task_id: str,
        payload: SubmissionTaskUpdatePayload,
        request: Request,
    ) -> dict[str, Any]:
        detail = service.update_submission_task(
            submission_id,
            task_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Task not found")
        return detail

    @router.post("/submissions/{submission_id}/artifacts")
    def add_submission_artifact(
        submission_id: str,
        payload: SubmissionArtifactCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        detail = service.add_submission_artifact(
            submission_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Submission not found")
        return detail

    @router.put("/submissions/{submission_id}/artifacts/{artifact_id}/archive")
    def archive_submission_artifact(
        submission_id: str,
        artifact_id: str,
        request: Request,
    ) -> dict[str, Any]:
        detail = service.archive_submission_artifact(
            submission_id,
            artifact_id,
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Artifact not found")
        return detail

    @router.post("/submissions/{submission_id}/comments")
    def add_submission_comment(
        submission_id: str,
        payload: SubmissionCommentCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        detail = service.add_submission_comment(
            submission_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Submission not found")
        return detail

    @router.get("/submissions/{submission_id}/approvals/{assignment_id}/history")
    def get_approval_assignment_history(
        submission_id: str,
        request: Request,
        assignment_id: str,
    ) -> list[dict[str, Any]]:
        return service.get_approval_assignment_history(
            submission_id,
            assignment_id,
            context.access_granted_actor(request),
        )

    @router.post("/submissions/{submission_id}/approvals/{assignment_id}/actions")
    def apply_submission_approval_action(
        submission_id: str,
        assignment_id: str,
        payload: SubmissionApprovalActionPayload,
        request: Request,
        background_tasks: BackgroundTasks,
    ) -> dict[str, Any]:
        detail = service.apply_approval_action(
            submission_id,
            assignment_id,
            payload.model_dump(exclude_none=True),
            context.access_granted_actor(request),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Approval assignment not found")
        background_tasks.add_task(service.dispatch_pending_notifications)
        return detail

    @router.post("/submissions/{submission_id}/approvals/{assignment_id}/remind")
    def remind_submission_approval(
        submission_id: str,
        assignment_id: str,
        request: Request,
        background_tasks: BackgroundTasks,
    ) -> dict[str, Any]:
        detail = service.remind_approval_assignment(
            submission_id,
            assignment_id,
            context.access_granted_actor(request),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Approval assignment not found")
        background_tasks.add_task(service.dispatch_pending_notifications)
        return detail

    @router.post("/submissions/{submission_id}/approvals/{assignment_id}/escalate")
    def escalate_submission_approval(
        submission_id: str,
        assignment_id: str,
        payload: SubmissionApprovalDelegatePayload,
        request: Request,
        background_tasks: BackgroundTasks,
    ) -> dict[str, Any]:
        detail = service.escalate_approval_assignment(
            submission_id,
            assignment_id,
            payload.model_dump(exclude_none=True),
            context.access_granted_actor(request),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Approval assignment not found")
        background_tasks.add_task(service.dispatch_pending_notifications)
        return detail

    @router.post("/submissions/{submission_id}/approvals/{assignment_id}/delegate")
    def delegate_submission_approval(
        submission_id: str,
        assignment_id: str,
        payload: SubmissionApprovalDelegatePayload,
        request: Request,
        background_tasks: BackgroundTasks,
    ) -> dict[str, Any]:
        detail = service.delegate_approval_assignment(
            submission_id,
            assignment_id,
            payload.model_dump(exclude_none=True),
            context.access_granted_actor(request),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Approval assignment not found")
        background_tasks.add_task(service.dispatch_pending_notifications)
        return detail

    @router.post("/submissions/{submission_id}/actions")
    def apply_submission_action(
        submission_id: str,
        payload: SubmissionActionPayload,
        request: Request,
    ) -> dict[str, Any]:
        detail = service.apply_submission_action(
            submission_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_MANAGER),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Submission not found")
        return detail
