# Breadcrumbs: backend > app > services > analytics models
# Purpose: Define the analytics helper models and shared option constants used by the analytics service modules.
# Public contract: Exports DecoratedSubmission and shared analytics option metadata for backend analytics helpers.
from __future__ import annotations

from dataclasses import dataclass
from typing import Any


DATE_RANGE_OPTIONS = (
    {"value": "last-month", "label": "Last Month"},
    {"value": "last-3-months", "label": "Last 3 Months"},
    {"value": "last-6-months", "label": "Last 6 Months"},
    {"value": "last-year", "label": "Last Year"},
    {"value": "ytd", "label": "Year to Date"},
    {"value": "custom", "label": "Custom Range"},
)
STATUS_FILTER_OPTIONS = (
    "Upcoming Due",
    "Overdue",
    "Returned / Reopened",
    "Open",
    "Completed",
)
REGULATORY_BODY_PALETTE = (
    ("#2d8b5f", "bg-[#2d8b5f]"),
    ("#3d9b6f", "bg-[#3d9b6f]"),
    ("#4dab7f", "bg-[#4dab7f]"),
    ("#5dbb8f", "bg-[#5dbb8f]"),
    ("#6dcb9f", "bg-[#6dcb9f]"),
    ("#7ddbb0", "bg-[#7ddbb0]"),
)


@dataclass(frozen=True)
class DecoratedSubmission:
    raw: dict[str, Any]
    status_category: str
    on_time: bool
    month_label: str
    lifecycle_flagged: bool
    lifecycle_flag_reason: str
    action_types: tuple[str, ...]
