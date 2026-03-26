# Breadcrumbs: backend > app > schemas > admin_requests
# Purpose: Define admin, access, agreement, notification, and export request payloads used by backend APIs.
# Public contract: Exports the admin-facing request payload models consumed by the API layer.

from __future__ import annotations

from typing import Literal

from pydantic import Field

from ..domain.constants import APPROVAL_TIMING_UNITS
from .request_base import StrictModel


class ActivationPayload(StrictModel):
    active: bool = True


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
        "APPROVAL_REMINDER",
        "APPROVAL_ESCALATED",
        "SUBMISSION_CREATED",
        "EXPORT_READY",
        "REQUEST_DUE_SOON",
        "REQUEST_OVERDUE",
        "ATTESTATION_OVERDUE",
        "CORRECTIVE_ACTION_OVERDUE",
    ]
    channel: Literal["EMAIL", "SLACK", "TEAMS"]
    recipients: str
    name: str | None = None
    enabled: bool = True


class ApprovalPolicyPayload(StrictModel):
    code: str
    name: str
    description: str = ""
    approval_mode: Literal["SEQUENTIAL", "ALL", "ANY"] = "SEQUENTIAL"
    any_activation_strategy: Literal["ALL_AT_ONCE", "PRIMARY_SUBSET_FIRST"] = "ALL_AT_ONCE"
    minimum_approvals: int = Field(ge=1, default=1)
    reminder_delay_days: int = Field(ge=0, default=0)
    reminder_interval_days: int = Field(ge=0, default=0)
    escalation_delay_days: int = Field(ge=0, default=0)
    reminder_delay_unit: Literal[*APPROVAL_TIMING_UNITS] = "BUSINESS_DAYS"
    reminder_interval_unit: Literal[*APPROVAL_TIMING_UNITS] = "BUSINESS_DAYS"
    escalation_delay_unit: Literal[*APPROVAL_TIMING_UNITS] = "BUSINESS_DAYS"
    escalation_targets_json: list[dict[str, str]] = Field(default_factory=list)
    default_delegate_targets_json: list[dict[str, str]] = Field(default_factory=list)
    is_active: bool = True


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
