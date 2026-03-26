"""
Breadcrumbs: backend > app > services > submission service package context
Purpose: Provide shared report-editor, holiday, and grouping helpers for submission package assembly.
Public contract: Exports package context helpers used by submission package builders and submission-start flows.
"""
from __future__ import annotations

from datetime import date
from typing import Any

from .submission_timeline import parse_date


# Section: shared package context helpers

def report_editor_for_submission(
    service,
    report_id: str | None,
    report_editor_cache: dict[str, dict[str, Any] | None],
    *,
    user_token: str | None = None,
) -> dict[str, Any] | None:
    if not report_id:
        return None
    if report_id not in report_editor_cache:
        report_editor_cache[report_id] = service.repository.get_report_editor(report_id, user_token=user_token)
    return report_editor_cache[report_id]


def holiday_dates_for_state(
    service,
    state: str | None,
    holiday_cache: dict[str, set[date]],
    *,
    user_token: str | None = None,
) -> set[date]:
    normalized_state = (state or "").strip().lower()
    if normalized_state not in holiday_cache:
        holiday_cache[normalized_state] = {
            parse_date(row["holiday_date"])
            for row in service.repository.list_holiday_rows(state, user_token=user_token)
        }
    return holiday_cache[normalized_state]


def group_rows_by_submission(
    rows: list[dict[str, Any]],
    submission_ids: set[str],
) -> dict[str, list[dict[str, Any]]]:
    grouped: dict[str, list[dict[str, Any]]] = {}
    for row in rows:
        if row["submission_id"] in submission_ids:
            grouped.setdefault(row["submission_id"], []).append(row)
    return grouped


__all__ = [
    "group_rows_by_submission",
    "holiday_dates_for_state",
    "report_editor_for_submission",
]
