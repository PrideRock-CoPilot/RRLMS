# Breadcrumbs: backend > app > repositories > admin config mappers
# Purpose: Convert admin configuration repository rows into stable API-facing payload fragments.
# Public contract: Exports mapping helpers used by admin configuration query assembly.
from __future__ import annotations

from typing import Any


# Section: admin configuration mappers

def map_admin_users(user_rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    return [{"id": row["id"], "name": row["name"], "email": row["email"], "role": row["role"]} for row in user_rows]


def map_role_scopes(role_rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    return [
        {
            "id": row["id"],
            "principal": row["principal"],
            "role": row["role"],
            "lob": row.get("lob") or "-",
            "state": row.get("state") or "-",
            "submissionState": row.get("submission_state") or "-",
        }
        for row in role_rows
    ]


def map_sla_profiles(sla_rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    return [
        {
            "id": row["id"],
            "code": row["code"],
            "name": row["name"],
            "description": row.get("description") or "",
            "active": bool(row.get("active", 0)),
            "reviewDays": row.get("review_days") or 0,
            "submissionDays": row.get("submission_days") or 0,
        }
        for row in sla_rows
    ]


def map_approval_policies(policy_rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    return [
        {
            "id": row["id"],
            "code": row["code"],
            "name": row["name"],
            "description": row.get("description") or "",
            "approvalMode": row.get("approval_mode") or "SEQUENTIAL",
            "anyActivationStrategy": row.get("any_activation_strategy") or "ALL_AT_ONCE",
            "minimumApprovals": int(row.get("minimum_approvals") or 1),
            "reminderDelayDays": int(row.get("reminder_delay_days") or 0),
            "reminderIntervalDays": int(row.get("reminder_interval_days") or 0),
            "escalationDelayDays": int(row.get("escalation_delay_days") or 0),
            "reminderDelayUnit": row.get("reminder_delay_unit") or "BUSINESS_DAYS",
            "reminderIntervalUnit": row.get("reminder_interval_unit") or "BUSINESS_DAYS",
            "escalationDelayUnit": row.get("escalation_delay_unit") or "BUSINESS_DAYS",
            "escalationTargets": row.get("escalation_targets_json") or [],
            "defaultDelegateTargets": row.get("default_delegate_targets_json") or [],
            "isActive": bool(row.get("is_active", 0)),
        }
        for row in policy_rows
    ]


def build_holiday_calendars(holiday_rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    calendars: dict[tuple[str, str, str], dict[str, Any]] = {}
    for row in holiday_rows:
        key = (row["calendar_code"], row["market_state"], row["name"])
        current = calendars.setdefault(
            key,
            {"code": row["calendar_code"], "marketState": row["market_state"], "name": row["name"], "dates": 0, "holidayDates": []},
        )
        current["dates"] += 1
        current["holidayDates"].append(row["holiday_date"])
    return list(calendars.values())


__all__ = [
    "build_holiday_calendars",
    "map_admin_users",
    "map_approval_policies",
    "map_role_scopes",
    "map_sla_profiles",
]
