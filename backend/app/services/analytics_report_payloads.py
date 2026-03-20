# Breadcrumbs: backend > app > services > analytics report payloads
# Purpose: Shape analytics response payloads and export rows from decorated submission data without coupling that logic to repository access.
# Public contract: Exports pure payload-building helpers used by the analytics service for report responses and exports.
from __future__ import annotations

from datetime import date, timedelta
from typing import Any

from ..domain.constants import SUBMISSION_ACTION_RESUBMISSION_CREATED
from .analytics_export_rows import export_row
from .analytics_models import (
    DATE_RANGE_OPTIONS,
    REGULATORY_BODY_PALETTE,
    STATUS_FILTER_OPTIONS,
    DecoratedSubmission,
)


# Section: analytics payload builders


def build_report_data(
    auth_summary: dict[str, Any],
    filter_option_source: list[DecoratedSubmission],
    decorated: list[DecoratedSubmission],
    rejected_count: int,
) -> dict[str, Any]:
    return {
        "auth": auth_summary,
        "filterOptions": build_filter_options(filter_option_source),
        "reports": build_report_sections(decorated, rejected_count),
        "rows": [export_row(submission) for submission in decorated],
    }


def build_filter_options(
    filter_option_source: list[DecoratedSubmission],
) -> dict[str, Any]:
    return {
        "dateRanges": list(DATE_RANGE_OPTIONS),
        "payors": sorted({item.raw["payor"] for item in filter_option_source}),
        "states": sorted({item.raw["state"] for item in filter_option_source}),
        "lobs": sorted({item.raw["lob"] for item in filter_option_source}),
        "statuses": list(STATUS_FILTER_OPTIONS),
        "regulatoryBodies": sorted(
            {item.raw["regulatory_body"] for item in filter_option_source},
        ),
    }


def build_report_sections(
    decorated: list[DecoratedSubmission],
    rejected_count: int,
) -> dict[str, Any]:
    completed = [item for item in decorated if item.status_category == "Completed"]
    return {
        "submissionStatus": [
            status_summary(
                "upcoming",
                "Upcoming Due",
                "Upcoming Due",
                decorated,
                "#fbbf24",
                "text-amber-400",
            ),
            status_summary(
                "overdue",
                "Overdue",
                "Overdue",
                decorated,
                "#ef4444",
                "text-red-500",
            ),
            status_summary(
                "open",
                "Total Open",
                "Open",
                decorated,
                "#3b82f6",
                "text-blue-500",
            ),
            status_summary(
                "returned",
                "Returned / Reopened",
                "Returned / Reopened",
                decorated,
                "#f97316",
                "text-orange-500",
            ),
            status_summary(
                "completed",
                "Completed",
                "Completed",
                decorated,
                "#10b981",
                "text-green-500",
            ),
        ],
        "compliance": [
            {"id": "ontime", "name": "On-Time", "value": len([item for item in completed if item.on_time])},
            {"id": "late", "name": "Late", "value": len([item for item in completed if not item.on_time])},
            {"id": "rejections", "name": "Rejections", "value": rejected_count},
            {
                "id": "resubmissions",
                "name": "Resubmissions",
                "value": len(
                    [
                        item
                        for item in decorated
                        if SUBMISSION_ACTION_RESUBMISSION_CREATED in item.action_types
                    ],
                ),
            },
            {
                "id": "returned-reopened",
                "name": "Returned / Reopened",
                "value": len([item for item in decorated if item.lifecycle_flagged]),
            },
        ],
        "monthlyTrend": monthly_trend(decorated),
        "riskMetrics": [
            risk_metric("overdue-sub", "Overdue Submissions", decorated, "OVERDUE"),
            risk_metric("at-risk-sub", "At-Risk Submissions", decorated, "AT_RISK"),
            {
                "id": "open-sub",
                "category": "Open Submissions",
                "count": len([item for item in decorated if item.status_category == "Open"]),
            },
            {
                "id": "flagged-lifecycle",
                "category": "Flagged Lifecycle Items",
                "count": len([item for item in decorated if item.lifecycle_flagged]),
            },
            {
                "id": "completed-sub",
                "category": "Completed Submissions",
                "count": len(completed),
            },
        ],
        "regulatoryBodies": regulatory_body_data(decorated),
    }
def monthly_trend(decorated: list[DecoratedSubmission]) -> list[dict[str, Any]]:
    months = rolling_month_labels()
    return [
        {
            "id": month.lower(),
            "month": month,
            "submitted": len([item for item in decorated if item.month_label == month]),
            "onTime": len([item for item in decorated if item.month_label == month and item.on_time]),
            "late": len(
                [
                    item
                    for item in decorated
                    if item.month_label == month
                    and item.status_category == "Completed"
                    and not item.on_time
                ],
            ),
        }
        for month in months
    ]


def regulatory_body_data(decorated: list[DecoratedSubmission]) -> list[dict[str, Any]]:
    bodies = sorted({item.raw["regulatory_body"] for item in decorated})
    return [
        {
            "id": body.lower(),
            "name": body,
            "submissions": len([item for item in decorated if item.raw["regulatory_body"] == body]),
            "color": REGULATORY_BODY_PALETTE[index % len(REGULATORY_BODY_PALETTE)][0],
            "badgeClass": REGULATORY_BODY_PALETTE[index % len(REGULATORY_BODY_PALETTE)][1],
        }
        for index, body in enumerate(bodies)
    ]


def status_summary(
    summary_id: str,
    name: str,
    category: str,
    decorated: list[DecoratedSubmission],
    color: str,
    text_class: str,
) -> dict[str, Any]:
    return {
        "id": summary_id,
        "name": name,
        "value": len([item for item in decorated if item.status_category == category]),
        "color": color,
        "textClass": text_class,
    }


def risk_metric(
    metric_id: str,
    category: str,
    decorated: list[DecoratedSubmission],
    risk_level: str,
) -> dict[str, Any]:
    return {
        "id": metric_id,
        "category": category,
        "count": len([item for item in decorated if item.raw["risk_level"] == risk_level]),
    }


def rolling_month_labels() -> list[str]:
    labels: list[str] = []
    pointer = date.today().replace(day=1)
    for _ in range(6):
        labels.append(pointer.strftime("%b"))
        pointer = (pointer - timedelta(days=1)).replace(day=1)
    labels.reverse()
    return labels
