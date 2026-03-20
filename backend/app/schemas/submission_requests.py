# Breadcrumbs: backend > app > schemas > submission_requests
# Purpose: Define submission workflow request payloads used by submission and Genie APIs.
# Public contract: Exports the submission-facing request payload models consumed by the API layer.

from __future__ import annotations

from typing import Any, Literal

from pydantic import Field

from .request_base import StrictModel


class SubmissionCreatePayload(StrictModel):
    period_start: str
    period_end: str
    report_format: str = ""
    submission_date: str | None = None
    comments: str = ""
    artifact_url: str | None = None
    artifact_name: str | None = None


class SubmissionTaskCreatePayload(StrictModel):
    task_name: str
    assignee: str
    due_date: str
    description: str = ""
    status: Literal["TODO", "IN_PROGRESS", "COMPLETED", "CANCELLED"] = "TODO"


class SubmissionTaskUpdatePayload(StrictModel):
    assignee: str | None = None
    due_date: str | None = None
    description: str | None = None
    status: Literal["TODO", "IN_PROGRESS", "COMPLETED", "CANCELLED"] | None = None


class SubmissionArtifactCreatePayload(StrictModel):
    artifact_name: str
    artifact_url: str
    artifact_type: str
    version: str = "v1.0"
    file_size: str = ""


class SubmissionCommentCreatePayload(StrictModel):
    content: str


class SubmissionApprovalActionPayload(StrictModel):
    action: Literal[
        "APPROVE",
        "DENY",
        "REQUEST_CLARIFICATION",
        "NOTE_ISSUE",
        "RETURN_FOR_REWORK",
        "REASSIGN",
        "DELEGATE",
        "ESCALATE",
        "REMIND",
    ]
    comments: str = ""
    metadata: dict[str, Any] = Field(default_factory=dict)


class SubmissionApprovalDelegatePayload(StrictModel):
    targets: list[dict[str, str]] = Field(default_factory=list)


class SubmissionActionPayload(StrictModel):
    action: Literal[
        "EXTENSION_REQUESTED",
        "EXTENSION_APPROVED",
        "SUBMITTED_TO_STATE",
        "RETURNED_BY_STATE",
        "ACCEPTED_BY_STATE",
        "RESUBMISSION_CREATED",
        "SANCTION_RECORDED",
        "CLOSE",
    ]
    reason: str = ""
    effective_date: str | None = None
    comments: str = ""
    metadata: dict[str, Any] = Field(default_factory=dict)


class GenieMessageCreatePayload(StrictModel):
    content: str = Field(min_length=1, max_length=4000)
