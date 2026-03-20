# Breadcrumbs: backend > app > schemas > catalog_requests
# Purpose: Define catalog and email template request payloads used by catalog and email APIs.
# Public contract: Exports the catalog-facing request payload models consumed by the API layer.

from __future__ import annotations

from typing import Any, Literal

from pydantic import Field

from .request_base import StrictModel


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
