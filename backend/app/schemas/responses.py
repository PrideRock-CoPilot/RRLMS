# Breadcrumbs: backend > app > schemas > responses
# Purpose: Implement the responses module for this repository area.
# Public contract: Exports the module surface used by adjacent features and callers.
from __future__ import annotations

from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class ResponseModel(BaseModel):
    model_config = ConfigDict(extra="allow")


class ApiMessage(ResponseModel):
    message: str


class ApiMessageWithRecord(ApiMessage):
    record: dict[str, Any]


class ApiMessageWithReport(ApiMessage):
    report: dict[str, Any]
    id: str | None = None


class ApiMessageWithSubmission(ApiMessage):
    submission: dict[str, Any]
    id: str | None = None


class AuthSummary(ResponseModel):
    actor_name: str
    actor_role: str
    actor_email: str
    auth_mode: str


class ExportJobSummary(ResponseModel):
    id: str
    requestedAt: str
    type: str
    format: str
    status: str
    runs: int
    requestedBy: str
    downloadUrl: str | None = None


class ExportRequestResponse(ApiMessage):
    job: ExportJobSummary


class NotificationEventSummary(ResponseModel):
    id: str
    trigger: str
    channel: str
    recipients: str
    status: str
    attempts: int
    relatedEntity: str
    createdAt: str
    sentAt: str | None = None
    errorMessage: str = ""


class AnalyticsSummaryResponse(ResponseModel):
    auth: AuthSummary
    operational: list[dict[str, Any]] = Field(default_factory=list)
    compliance: list[dict[str, Any]] = Field(default_factory=list)
    risk: list[dict[str, Any]] = Field(default_factory=list)
    exportJobs: list[ExportJobSummary] = Field(default_factory=list)

