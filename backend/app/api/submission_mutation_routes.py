# Breadcrumbs: backend > app > api > submission mutation routes
# Purpose: Register submission detail mutation endpoints outside the main submission route registrar.
# Public contract: Exports include_submission_mutation_routes for submission task, comment, artifact, and governance endpoints.
from __future__ import annotations

from typing import Any

from fastapi import APIRouter, HTTPException, Request

from ..domain.constants import ROLE_ANALYST
from ..schemas.requests import (
    SubmissionArtifactCreatePayload,
    SubmissionAttestationActionPayload,
    SubmissionAttestationCreatePayload,
    SubmissionCommentCreatePayload,
    SubmissionCorrectiveActionCreatePayload,
    SubmissionCorrectiveActionUpdatePayload,
    SubmissionEvidenceCreatePayload,
    SubmissionExternalEventCreatePayload,
    SubmissionTaskCreatePayload,
    SubmissionTaskUpdatePayload,
)
from ..services.rrlms_service import RrlmsService
from .route_context import RouteContext


# Section: submission mutation route registration

def include_submission_mutation_routes(
    router: APIRouter,
    service: RrlmsService,
    context: RouteContext,
) -> None:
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

    @router.post("/submissions/{submission_id}/attestations")
    def add_submission_attestation(
        submission_id: str,
        payload: SubmissionAttestationCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        detail = service.add_submission_attestation(
            submission_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Submission not found")
        return detail

    @router.post("/submissions/{submission_id}/attestations/{attestation_id}/actions")
    def update_submission_attestation(
        submission_id: str,
        attestation_id: str,
        payload: SubmissionAttestationActionPayload,
        request: Request,
    ) -> dict[str, Any]:
        detail = service.update_submission_attestation(
            submission_id,
            attestation_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Submission attestation not found")
        return detail

    @router.post("/submissions/{submission_id}/external-events")
    def add_submission_external_event(
        submission_id: str,
        payload: SubmissionExternalEventCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        try:
            detail = service.add_submission_external_event(
                submission_id,
                payload.model_dump(exclude_none=True),
                context.actor_with_role(request, ROLE_ANALYST),
            )
        except ValueError as error:
            raise HTTPException(status_code=400, detail=str(error)) from error
        if not detail:
            raise HTTPException(status_code=404, detail="Submission not found")
        return detail

    @router.post("/submissions/{submission_id}/evidence")
    def add_submission_evidence(
        submission_id: str,
        payload: SubmissionEvidenceCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        detail = service.add_submission_evidence(
            submission_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Submission not found")
        return detail

    @router.post("/submissions/{submission_id}/corrective-actions")
    def add_submission_corrective_action(
        submission_id: str,
        payload: SubmissionCorrectiveActionCreatePayload,
        request: Request,
    ) -> dict[str, Any]:
        detail = service.add_submission_corrective_action(
            submission_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Submission not found")
        return detail

    @router.put("/submissions/{submission_id}/corrective-actions/{corrective_action_id}")
    def update_submission_corrective_action(
        submission_id: str,
        corrective_action_id: str,
        payload: SubmissionCorrectiveActionUpdatePayload,
        request: Request,
    ) -> dict[str, Any]:
        detail = service.update_submission_corrective_action(
            submission_id,
            corrective_action_id,
            payload.model_dump(exclude_none=True),
            context.actor_with_role(request, ROLE_ANALYST),
        )
        if not detail:
            raise HTTPException(status_code=404, detail="Submission corrective action not found")
        return detail
