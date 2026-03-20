from __future__ import annotations

from calendar import monthrange
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from typing import Any

from ..domain.constants import (
    SLA_STATUS_AT_RISK,
    SLA_STATUS_NORMAL,
    SLA_STATUS_OVERDUE,
    SLA_STATUS_REJECTED,
)


@dataclass(frozen=True)
class SubmissionSchedule:
    due_to_state: date
    due_to_plan: date
    idd: date
    internal_data_ready: date


def utc_today() -> date:
    return datetime.now(timezone.utc).date()


def parse_date(value: str) -> date:
    if "T" in value:
        return datetime.fromisoformat(value.replace("Z", "+00:00")).date()
    return date.fromisoformat(value)


def parse_optional_date(value: Any) -> date | None:
    if value in (None, ""):
        return None
    return parse_date(str(value))


def days_until(value: date, *, today: date | None = None) -> int:
    return (value - (today or utc_today())).days


def subtract_business_days(
    start_date: date,
    days: int,
    holiday_dates: set[date],
) -> date:
    current = start_date
    remaining = max(days, 0)
    while remaining > 0:
        current -= timedelta(days=1)
        if current.weekday() >= 5 or current in holiday_dates:
            continue
        remaining -= 1
    return current


def risk_level(due_to_state: date, today: date) -> str:
    days_until_due = (due_to_state - today).days
    if days_until_due < 0:
        return SLA_STATUS_OVERDUE
    if days_until_due <= 3:
        return SLA_STATUS_AT_RISK
    return SLA_STATUS_NORMAL


def sla_status_for_due_date(due_date: date | None, today: date) -> str:
    if due_date is None:
        return SLA_STATUS_NORMAL
    return risk_level(due_date, today)


def highest_sla_status(statuses: list[str]) -> str:
    if SLA_STATUS_OVERDUE in statuses:
        return SLA_STATUS_OVERDUE
    if SLA_STATUS_AT_RISK in statuses:
        return SLA_STATUS_AT_RISK
    if SLA_STATUS_REJECTED in statuses:
        return SLA_STATUS_REJECTED
    if statuses:
        return statuses[0]
    return SLA_STATUS_NORMAL


def resolve_due_to_state(
    report: dict[str, Any],
    payload: dict[str, Any],
    *,
    today: date | None = None,
) -> date:
    if payload.get("submission_date"):
        return parse_date(str(payload["submission_date"]))

    current_date = today or utc_today()
    period_end = parse_date(str(payload.get("period_end") or current_date.isoformat()))
    due_day = report.get("due_day")
    if not due_day:
        return period_end

    if report.get("frequency") == "Annually":
        year = period_end.year + 1
        month = 1
    else:
        year = period_end.year
        month = period_end.month + 1
        if month == 13:
            year += 1
            month = 1

    return date(year, month, min(int(due_day), monthrange(year, month)[1]))


def build_schedule_from_due_to_state(
    *,
    due_to_state: date,
    holiday_dates: set[date],
    analyst_days: int,
    manager_days: int,
    compliance_days: int,
    final_days: int,
    buffer_days: int,
) -> SubmissionSchedule:
    due_to_plan = subtract_business_days(due_to_state, final_days + buffer_days, holiday_dates)
    idd = subtract_business_days(
        due_to_state,
        final_days + compliance_days + manager_days + buffer_days,
        holiday_dates,
    )
    internal_data_ready = subtract_business_days(
        due_to_state,
        analyst_days + manager_days + compliance_days + final_days + buffer_days,
        holiday_dates,
    )
    return SubmissionSchedule(
        due_to_state=due_to_state,
        due_to_plan=due_to_plan,
        idd=idd,
        internal_data_ready=internal_data_ready,
    )


def build_submission_schedule(
    *,
    report: dict[str, Any],
    payload: dict[str, Any],
    workflow_timeline: dict[str, Any],
    sla_profile: dict[str, Any] | None,
    holiday_dates: set[date],
    today: date | None = None,
) -> SubmissionSchedule:
    due_to_state = resolve_due_to_state(report, payload, today=today)

    analyst_days = int(
        workflow_timeline.get("analyst_start_days")
        or max(int((sla_profile or {}).get("submission_days") or 0), 5)
    )
    manager_days = int(
        workflow_timeline.get("manager_review_days")
        or max(int((sla_profile or {}).get("review_days") or 0), 2)
    )
    compliance_days = int(workflow_timeline.get("compliance_review_days") or 0)
    final_days = int(workflow_timeline.get("final_approval_days") or 1)
    buffer_days = int(workflow_timeline.get("buffer_days") or 1)

    return build_schedule_from_due_to_state(
        due_to_state=due_to_state,
        holiday_dates=holiday_dates,
        analyst_days=analyst_days,
        manager_days=manager_days,
        compliance_days=compliance_days,
        final_days=final_days,
        buffer_days=buffer_days,
    )
