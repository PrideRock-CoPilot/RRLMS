# Breadcrumbs: backend > app > schemas > request workflow requests
# Purpose: Define request-intake and correspondence payloads used by the request workflow APIs.
# Public contract: Exports the request-domain payload models consumed by the API layer.

from __future__ import annotations

from typing import Literal

from pydantic import Field

from .request_base import StrictModel


class AdHocRequestCreatePayload(StrictModel):
    request_type: Literal["QUESTION", "REPORT"]
    source: str = Field(min_length=1, max_length=200)
    origin_channel: str = Field(min_length=1, max_length=200)
    requester_name: str = Field(min_length=1, max_length=200)
    requester_email: str | None = None
    state_contact_name: str | None = None
    state_contact_email: str | None = None
    impacted_staff: list[str] = Field(default_factory=list)
    due_date: str | None = None
    related_report_id: str | None = None
    related_report_name: str | None = None
    request_detail: str = Field(min_length=10, max_length=4000)
    owner_name: str | None = None
    submit_elsewhere: bool = False


class AdHocRequestActionPayload(StrictModel):
    action: Literal[
        "TRIAGE",
        "START_REVIEW",
        "START_WORK",
        "ANSWER",
        "FULFILL",
        "ROUTE_ELSEWHERE",
        "CLOSE",
        "REOPEN",
    ]
    owner_name: str | None = None
    resolution_summary: str = ""
    due_date: str | None = None
    submit_elsewhere: bool | None = None


class ReportChangeRequestCreatePayload(StrictModel):
    request_kind: Literal[
        "NEW_REPORT",
        "TEMPLATE_UPDATE",
        "DUE_DATE_CHANGE",
        "METADATA_CHANGE",
    ]
    source: str = Field(min_length=1, max_length=200)
    origin_channel: str = Field(min_length=1, max_length=200)
    requester_name: str = Field(min_length=1, max_length=200)
    requester_email: str | None = None
    state_contact_name: str | None = None
    state_contact_email: str | None = None
    due_date: str | None = None
    target_report_id: str | None = None
    target_report_name: str | None = None
    requested_changes_summary: str = Field(min_length=10, max_length=4000)
    owner_name: str | None = None


class ReportChangeRequestActionPayload(StrictModel):
    action: Literal[
        "START_REVIEW",
        "APPROVE",
        "BEGIN_IMPLEMENTATION",
        "MARK_IMPLEMENTED",
        "DENY",
        "CLOSE",
        "REOPEN",
    ]
    owner_name: str | None = None
    due_date: str | None = None
    implementation_outcome: str = ""
    implemented_report_id: str | None = None


class RequestCorrespondenceCreatePayload(StrictModel):
    direction: Literal["OUTBOUND", "INBOUND"]
    channel: str = Field(min_length=1, max_length=200)
    occurred_at: str
    participants: list[str] = Field(default_factory=list)
    subject: str = Field(min_length=1, max_length=500)
    summary: str = Field(min_length=5, max_length=4000)
    external_message_id: str | None = None
    external_thread_id: str | None = None
    evidence_url: str | None = None
