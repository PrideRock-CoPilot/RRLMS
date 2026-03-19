from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class ActivationPayload(StrictModel):
    active: bool = True


class EmailTemplatePayload(StrictModel):
    name: str = ""
    subject: str = ""
    logoUrl: str | None = None
    logo_url: str | None = None
    brandColor: str | None = None
    brand_color: str | None = None
    blocks: list[dict[str, Any]] = Field(default_factory=list)
    blocks_json: list[dict[str, Any]] = Field(default_factory=list)
    isDefault: bool | None = None
    is_default: bool | None = None


class CatalogEntryPayload(StrictModel):
    report_name: str
    payor: str
    state: str
    lob: str
    regulatory_body: str
    frequency: Literal["Monthly", "Quarterly", "Annually", "Ad-Hoc"]
    due_day: int | None = None
    sla_profile_id: str | None = None
    description: str = ""
    submission_channel: str = "MANUAL"
    selected_layout_template_id: str | None = None
    report_formats: list[str] = Field(default_factory=list)
    approval_path: list[dict[str, Any]] = Field(default_factory=list)
    workflow_steps: list[dict[str, Any]] = Field(default_factory=list)
    workflow_timeline: dict[str, int] = Field(default_factory=dict)
    layout_templates: list[dict[str, Any]] = Field(default_factory=list)
    sql_queries: list[dict[str, Any]] = Field(default_factory=list)
    storage_links: list[dict[str, Any]] = Field(default_factory=list)
    notes: list[dict[str, Any]] = Field(default_factory=list)
    comments: list[dict[str, Any]] = Field(default_factory=list)
    email_template: EmailTemplatePayload | None = None
    email_template_id: str | None = None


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


class SubmissionApprovalPayload(StrictModel):
    decision: Literal["Approved", "Rejected"]
    comments: str = ""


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


class ConfigDropdownCreatePayload(StrictModel):
    config_type: str
    display_value: str
    value_key: str | None = None
    start_date: str
    end_date: str | None = None


class ConfigDropdownDeactivatePayload(StrictModel):
    end_date: str | None = None


class HolidayCreatePayload(StrictModel):
    calendar_code: str
    market_state: str
    name: str
    holiday_date: str
    is_recurring: bool = False


class RoleScopeCreatePayload(StrictModel):
    principal: str
    role: Literal["REQUESTER", "ANALYST", "MANAGER", "BUSINESS_OWNER", "COMPLIANCE", "ADMIN"]
    lob: str | None = None
    state: str | None = None
    submission_state: str | None = None


class RoleAssignmentCreatePayload(StrictModel):
    assignment_type: Literal["USER", "GROUP"]
    principal_identifier: str
    role_name: Literal["REQUESTER", "ANALYST", "MANAGER", "BUSINESS_OWNER", "COMPLIANCE", "ADMIN"]
    effective_from: str
    effective_until: str | None = None
    reason: str = ""


class AccessRequestCreatePayload(StrictModel):
    business_justification: str = Field(min_length=10, max_length=2000)
    requested_role: Literal["ANALYST", "MANAGER", "BUSINESS_OWNER", "COMPLIANCE", "ADMIN"] | None = None
    manager_email: str | None = None


class GenieMessageCreatePayload(StrictModel):
    content: str = Field(min_length=1, max_length=4000)


class AccessRequestDecisionPayload(StrictModel):
    request_status: Literal["APPROVED", "DENIED"]
    approved_role: Literal["ANALYST", "MANAGER", "BUSINESS_OWNER", "COMPLIANCE", "ADMIN"] | None = None
    reviewer_comments: str = ""


class UserAgreementCreatePayload(StrictModel):
    agreement_type: Literal["TERMS_OF_SERVICE", "PRIVACY_POLICY", "ACCEPTABLE_USE", "CUSTOM"]
    title: str
    content: str = Field(min_length=10)
    version: str
    effective_from: str
    effective_until: str | None = None
    requires_acceptance: bool = True


class NotificationRuleCreatePayload(StrictModel):
    code: str
    trigger_event: Literal[
        "TASK_OVERDUE",
        "SUBMISSION_OVERDUE",
        "APPROVAL_OVERDUE",
        "APPROVAL_NEEDED",
        "APPROVAL_RECORDED",
        "SUBMISSION_CREATED",
        "EXPORT_READY",
    ]
    channel: Literal["EMAIL", "SLACK", "TEAMS"]
    recipients: str
    name: str | None = None
    enabled: bool = True


class SlaProfileCreatePayload(StrictModel):
    code: str
    name: str
    description: str = ""
    review_days: int = Field(ge=0)
    submission_days: int = Field(ge=0)
    active: bool = True


class AnalyticsExportRequest(StrictModel):
    report_type: str
    format: Literal["csv", "xlsx", "pdf"]
    date_range: str = "last-6-months"
    payor: list[str] = Field(default_factory=list)
    state: list[str] = Field(default_factory=list)
    lob: list[str] = Field(default_factory=list)
    status: list[str] = Field(default_factory=list)
    regulatory_body: list[str] = Field(default_factory=list)


class ExportJobStatusUpdatePayload(StrictModel):
    status: Literal["QUEUED", "READY", "FAILED"]
    download_url: str | None = None
