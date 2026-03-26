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


class SubmissionAttestationCreatePayload(StrictModel):
    attestation_type: str = Field(min_length=1, max_length=200)
    requested_role: str = Field(min_length=1, max_length=100)
    requested_from: str = Field(min_length=1, max_length=200)
    due_at: str | None = None
    comments: str = ""


class SubmissionAttestationActionPayload(StrictModel):
    status: Literal["PENDING", "ATTESTED", "REJECTED", "BYPASSED_DUE_TO_DEADLINE"]
    comments: str = ""
    bypass_reason: str = ""


class SubmissionExternalEventCreatePayload(StrictModel):
    stage: Literal[
        "SUBMITTED",
        "TECHNICAL_REJECTED",
        "TECHNICAL_ACCEPTED",
        "BUSINESS_RETURNED",
        "ACCEPTED_FINAL",
        "DEFAULT_OR_PENALTY",
        "RESUBMISSION_REQUIRED",
    ]
    event_date: str
    summary: str = ""
    metadata: dict[str, Any] = Field(default_factory=dict)


class SubmissionEvidenceCreatePayload(StrictModel):
    evidence_type: str = Field(min_length=1, max_length=200)
    storage_provider: str = Field(min_length=1, max_length=200)
    reference_url: str = Field(min_length=1, max_length=4000)
    checksum_hash: str = ""
    captured_at: str | None = None
    captured_by: str | None = None
    retention_until: str | None = None
    description: str = ""
    external_event_id: str | None = None


class SubmissionCorrectiveActionCreatePayload(StrictModel):
    issue_source: str = Field(min_length=1, max_length=200)
    issue_identified_at: str
    resubmission_reason: str = Field(min_length=1, max_length=4000)
    resubmission_due_date: str | None = None
    corrective_action_summary: str = ""
    resolution_summary: str = ""
    external_event_id: str | None = None


class SubmissionCorrectiveActionUpdatePayload(StrictModel):
    resubmission_reason: str | None = None
    resubmission_due_date: str | None = None
    corrective_action_summary: str | None = None
    resolution_summary: str | None = None
    closed_at: str | None = None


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
    override_reason: str = ""
    metadata: dict[str, Any] = Field(default_factory=dict)


class SubmissionApprovalDelegatePayload(StrictModel):
    targets: list[dict[str, str]] = Field(default_factory=list)
    override_reason: str = ""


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
