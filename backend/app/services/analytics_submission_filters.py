# Breadcrumbs: backend > app > services > analytics submission filters
# Purpose: Decorate, filter, and classify submission records for analytics reporting without coupling that logic to service orchestration.
# Public contract: Exports pure helpers used by the analytics service to decorate submissions and apply report filters.
from __future__ import annotations

from datetime import date, datetime, timedelta
from typing import Any

from ..domain.constants import (
    SUBMISSION_ACTION_RESUBMISSION_CREATED,
    SUBMISSION_ACTION_RETURNED_BY_STATE,
    WORKFLOW_RETURNED_BY_STATE,
)
from .analytics_models import DecoratedSubmission


FLAGGED_ACTION_TYPES = (
    SUBMISSION_ACTION_RETURNED_BY_STATE,
    SUBMISSION_ACTION_RESUBMISSION_CREATED,
)


# Section: submission decoration and filtering

def group_actions_by_submission(
    actions: list[dict[str, Any]],
) -> dict[str, list[dict[str, Any]]]:
    grouped: dict[str, list[dict[str, Any]]] = {}
    for action in actions:
        grouped.setdefault(str(action.get("submission_id") or ""), []).append(action)
    return grouped


def decorate_submission(
    submission: dict[str, Any],
    actions: list[dict[str, Any]],
) -> DecoratedSubmission:
    due_date = parse_date(submission.get("due_to_state"))
    submitted_date = parse_date(submission.get("submitted_date"))
    baseline = parse_date(submission.get("period_end")) or due_date
    action_types = tuple(
        str(action.get("action_type") or "")
        for action in actions
        if str(action.get("action_type") or "")
    )
    lifecycle_flagged = any(action_type in FLAGGED_ACTION_TYPES for action_type in action_types)
    return DecoratedSubmission(
        raw=submission,
        status_category=status_category(submission, lifecycle_flagged),
        on_time=bool(submitted_date and due_date and submitted_date <= due_date),
        month_label=baseline.strftime("%b") if baseline else "N/A",
        lifecycle_flagged=lifecycle_flagged,
        lifecycle_flag_reason=build_lifecycle_flag_reason(submission, action_types),
        action_types=action_types,
    )


def filter_submissions(
    decorated_submissions: list[DecoratedSubmission],
    filters: dict[str, Any],
) -> list[DecoratedSubmission]:
    return [
        submission
        for submission in decorated_submissions
        if matches_filters(submission, filters)
    ]


def filter_option_source(
    decorated_submissions: list[DecoratedSubmission],
    filters: dict[str, Any],
) -> list[DecoratedSubmission]:
    date_range = resolved_date_range(filters)
    return [
        submission
        for submission in decorated_submissions
        if within_date_range(submission, date_range)
    ]


def matches_filters(
    submission: DecoratedSubmission,
    filters: dict[str, Any],
) -> bool:
    if not within_date_range(submission, resolved_date_range(filters)):
        return False

    for key, row_key in (
        ("payor", "payor"),
        ("state", "state"),
        ("lob", "lob"),
        ("regulatory_body", "regulatory_body"),
    ):
        expected = filters.get(key) or filters.get(camel_name(key)) or []
        if expected and submission.raw[row_key] not in expected:
            return False

    statuses = filters.get("status") or []
    return not statuses or submission.status_category in statuses


def resolved_date_range(filters: dict[str, Any]) -> str:
    return str(filters.get("date_range") or filters.get("dateRange") or "last-6-months")


def parse_date(value: Any) -> date | None:
    if not value:
        return None
    text = str(value)
    try:
        if "T" in text:
            return datetime.fromisoformat(text.replace("Z", "+00:00")).date()
        return date.fromisoformat(text)
    except ValueError:
        return None


def within_date_range(submission: DecoratedSubmission, date_range: str) -> bool:
    if date_range == "custom":
        return True
    target_date = parse_date(submission.raw.get("due_to_state")) or parse_date(
        submission.raw.get("period_end"),
    )
    if not target_date:
        return True
    now = date.today()
    if date_range == "last-month":
        start = now - timedelta(days=31)
    elif date_range == "last-3-months":
        start = now - timedelta(days=93)
    elif date_range == "last-year":
        start = date(now.year - 1, now.month, max(1, min(now.day, 28)))
    elif date_range == "ytd":
        start = date(now.year, 1, 1)
    else:
        start = now - timedelta(days=186)
    return start <= target_date <= now


def status_category(submission: dict[str, Any], lifecycle_flagged: bool) -> str:
    if submission.get("status") in {"Completed", "Closed"} or submission.get(
        "risk_level",
    ) == "COMPLETED":
        return "Completed"
    if submission.get("workflow_state") == WORKFLOW_RETURNED_BY_STATE:
        return "Returned / Reopened"
    if submission.get("risk_level") == "OVERDUE":
        return "Overdue"
    if int(submission.get("days_until_due") or 0) <= 14:
        return "Upcoming Due"
    if lifecycle_flagged:
        return "Returned / Reopened"
    return "Open"


def build_lifecycle_flag_reason(
    submission: dict[str, Any],
    action_types: tuple[str, ...],
) -> str:
    if submission.get("workflow_state") == WORKFLOW_RETURNED_BY_STATE:
        return "Returned by State"
    for action_type in action_types:
        if action_type in FLAGGED_ACTION_TYPES:
            return action_type.replace("_", " ").title()
    return ""


def camel_name(value: str) -> str:
    head, *tail = value.split("_")
    return head + "".join(token.title() for token in tail)
