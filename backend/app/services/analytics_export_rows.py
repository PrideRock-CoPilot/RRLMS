# Breadcrumbs: backend > app > services > analytics export rows
# Purpose: Build export-ready analytics row sets from report summary metrics and decorated submissions.
# Public contract: Exports analytics export-row helpers used by the analytics service and report payload builders.
from __future__ import annotations

from typing import Any

from .analytics_models import DecoratedSubmission


def export_row(submission: DecoratedSubmission) -> dict[str, Any]:
    return {
        "submission_id": submission.raw.get("submission_id"),
        "report_id": submission.raw.get("report_id"),
        "report_name": submission.raw.get("report_name"),
        "payor": submission.raw.get("payor"),
        "state": submission.raw.get("state"),
        "lob": submission.raw.get("lob"),
        "regulatory_body": submission.raw.get("regulatory_body"),
        "workflow_state": submission.raw.get("workflow_state"),
        "status": submission.status_category,
        "lifecycle_flagged": "Yes" if submission.lifecycle_flagged else "No",
        "lifecycle_flag_reason": submission.lifecycle_flag_reason,
        "due_to_state": submission.raw.get("due_to_state"),
        "submitted_date": submission.raw.get("submitted_date") or "",
    }


def submission_export_rows(rows: list[dict[str, Any]]) -> tuple[list[str], list[list[object]]]:
    headers = [
        "Submission ID",
        "Report ID",
        "Report Name",
        "Payor",
        "State",
        "LOB",
        "Regulatory Body",
        "Workflow State",
        "Status",
        "Lifecycle Flagged",
        "Lifecycle Flag Reason",
        "Due to State",
        "Submitted Date",
    ]
    return headers, [[row.get(header_to_key(header), "") for header in headers] for row in rows]


def metric_export_rows(rows: list[dict[str, Any]]) -> tuple[list[str], list[list[object]]]:
    return ["Label", "Value"], [
        [row.get("label") or row.get("name"), metric_value(row)]
        for row in rows
    ]


def header_to_key(header: str) -> str:
    return header.lower().replace(" ", "_")


def metric_value(row: dict[str, Any]) -> Any:
    if "value" in row:
        return row.get("value")
    return row.get("count")
