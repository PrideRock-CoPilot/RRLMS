# Breadcrumbs: backend > app > repositories > admin config queries
# Purpose: Own admin configuration and dashboard read helpers for the repository layer.
# Public contract: Exports admin configuration query helpers used by the admin repository facade.
from __future__ import annotations

from typing import Any

from ..domain.constants import NOTIFICATION_CHANNELS, NOTIFICATION_TRIGGERS, ROLE_NAMES
from ..sql import table_names as tables
from .base import _date_only


# Section: admin configuration reads

def list_role_scope_rows(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    return repository._fetch_all_sql(
        "config/select_active_role_scopes.sql",
        user_token=user_token,
        table=repository.qualify(tables.ROLE_SCOPES),
    )


def get_sla_profile(repository, sla_profile_id: str | None, *, user_token: str | None = None) -> dict[str, Any] | None:
    if not sla_profile_id:
        return None
    rows = load_sla_profiles(repository, user_token=user_token)
    return next((row for row in rows if row["id"] == sla_profile_id), None)


def list_holiday_rows(
    repository,
    market_state: str | None = None,
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "config/select_active_holidays.sql",
        user_token=user_token,
        table=repository.qualify(tables.HOLIDAYS),
    )
    if not market_state:
        return rows
    normalized = market_state.strip().lower()
    return [row for row in rows if str(row.get("market_state", "")).strip().lower() == normalized]


def list_notification_rule_rows(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    return repository._fetch_all_sql(
        "config/select_active_notification_rules.sql",
        user_token=user_token,
        table=repository.qualify(tables.NOTIFICATION_RULES),
    )


def list_notification_events(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    return repository._fetch_all_sql(
        "config/select_active_notification_events.sql",
        user_token=user_token,
        table=repository.qualify(tables.NOTIFICATION_EVENTS),
    )


def get_report_form_config(repository, *, user_token: str | None = None) -> dict[str, Any]:
    user_rows = load_active_user_rows(repository, user_token=user_token)
    role_rows = list_role_scope_rows(repository, user_token=user_token)
    sla_rows = load_sla_profiles(repository, user_token=user_token)
    approval_policies = repository.list_approval_policies(user_token=user_token)
    return {
        "users": map_admin_users(user_rows),
        "dropdowns": load_dropdown_groups(repository, user_token=user_token),
        "roleScopes": map_role_scopes(role_rows),
        "slaProfiles": map_sla_profiles(sla_rows),
        "approvalPolicies": map_approval_policies(approval_policies),
        "availableRoles": list(ROLE_NAMES),
    }


def get_admin_config(repository, *, user_token: str | None = None) -> dict[str, Any]:
    user_rows = load_active_user_rows(repository, user_token=user_token)
    holiday_rows = list_holiday_rows(repository, user_token=user_token)
    notification_rows = list_notification_rule_rows(repository, user_token=user_token)
    notification_events = list_notification_events(repository, user_token=user_token)
    sla_rows = load_sla_profiles(repository, user_token=user_token)
    approval_policies = repository.list_approval_policies(user_token=user_token)
    return {
        "users": map_admin_users(user_rows),
        "dropdowns": load_dropdown_groups(repository, user_token=user_token),
        "holidayCalendars": build_holiday_calendars(holiday_rows),
        "roleScopes": map_role_scopes(list_role_scope_rows(repository, user_token=user_token)),
        "approvalPolicies": map_approval_policies(approval_policies),
        "notificationRules": [
            {
                "id": row["id"],
                "code": row["code"],
                "trigger": row["trigger_event"],
                "channel": row["channel"],
                "recipients": row["recipients"],
            }
            for row in notification_rows
        ],
        "notificationEvents": [
            {
                "id": row["id"],
                "trigger": row["trigger_event"],
                "channel": row["channel"],
                "recipients": row["recipients"],
                "status": row["status"],
                "attempts": row.get("attempts") or 0,
                "relatedEntity": f"{row['related_entity_type']}:{row['related_entity_id']}",
                "createdAt": row["created_at"],
                "sentAt": row.get("sent_at"),
                "errorMessage": row.get("error_message") or "",
            }
            for row in notification_events
        ],
        "exportJobs": [
            {
                "id": row["id"],
                "requestedAt": row["requested_at"],
                "type": row["job_type"],
                "format": row["format"],
                "status": row["status"],
                "runs": row["runs"],
                "requestedBy": row["requested_by"],
                "downloadUrl": row.get("download_url") or "",
            }
            for row in repository._fetch_all_sql(
                "analytics/select_active_export_jobs.sql",
                user_token=user_token,
                table=repository.qualify(tables.EXPORT_JOBS),
            )
        ],
        "slaProfiles": map_sla_profiles(sla_rows),
        "availableRoles": list(ROLE_NAMES),
        "availableNotificationTriggers": list(NOTIFICATION_TRIGGERS),
        "availableNotificationChannels": list(NOTIFICATION_CHANNELS),
    }


def load_active_user_rows(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    return repository._fetch_all_sql(
        "config/select_active_users.sql",
        user_token=user_token,
        table=repository.qualify(tables.USERS),
    )


def load_dropdown_groups(repository, *, user_token: str | None = None) -> dict[str, list[dict[str, Any]]]:
    grouped: dict[str, list[dict[str, Any]]] = {}
    for row in repository._fetch_all_sql(
        "config/select_active_config_values.sql",
        user_token=user_token,
        table=repository.qualify(tables.CONFIG_VALUES),
    ):
        grouped.setdefault(row["config_type"], []).append(
            {
                "id": row["id"],
                "value": row["display_value"],
                "startDate": row["start_date"],
                "endDate": row.get("end_date"),
                "createdBy": row["created_by"],
                "createdAt": _date_only(row["created_at"]),
            }
        )
    return grouped


def load_sla_profiles(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    return repository._fetch_all_sql(
        "config/select_active_sla_profiles.sql",
        user_token=user_token,
        table=repository.qualify(tables.SLA_PROFILES),
    )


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
    "get_admin_config",
    "get_report_form_config",
    "get_sla_profile",
    "list_holiday_rows",
    "list_notification_events",
    "list_notification_rule_rows",
    "list_role_scope_rows",
]
