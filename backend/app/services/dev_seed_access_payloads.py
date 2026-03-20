# Breadcrumbs: backend > app > services > dev seed access payloads
# Purpose: Build the access, configuration, and notification slices of the local development seed payload.
# Public contract: Exports the access-domain seed payload builder used by the dev_seed entrypoint.
from __future__ import annotations

from ..config import Settings
from .dev_seed_support import (
    build_default_email_blocks,
    build_local_dev_admin_role_assignment_record,
    build_local_dev_admin_user_record,
)


# Section: access-domain seed payload

def build_access_seed_payload(settings: Settings | None = None) -> dict[str, list[dict[str, object]]]:
    return {
        "users": [
            build_local_dev_admin_user_record(settings),
            {"id": "manager-1", "name": "Sarah Johnson", "email": "sarah.johnson@rrlms.local", "role": "MANAGER", "is_active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
            {"id": "analyst-1", "name": "Mike Chen", "email": "mike.chen@rrlms.local", "role": "ANALYST", "is_active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
            {"id": "analyst-2", "name": "Emily Davis", "email": "emily.davis@rrlms.local", "role": "ANALYST", "is_active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
            {"id": "reviewer-1", "name": "John Smith", "email": "john.smith@rrlms.local", "role": "REVIEWER", "is_active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
            {"id": "owner-1", "name": "Business Owner", "email": "owner-1@rrlms.local", "role": "BUSINESS_OWNER", "is_active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
            {"id": "compliance-1", "name": "Compliance User", "email": "compliance-1@rrlms.local", "role": "COMPLIANCE", "is_active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
        ],
        "config_values": [
            {"id": "cfg-payor-1", "config_type": "payor", "value_key": "Medicaid", "display_value": "Medicaid", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-payor-2", "config_type": "payor", "value_key": "Medicare", "display_value": "Medicare", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-payor-3", "config_type": "payor", "value_key": "Exchange", "display_value": "Exchange", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-state-1", "config_type": "state", "value_key": "MN", "display_value": "MN", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-state-2", "config_type": "state", "value_key": "TX", "display_value": "TX", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-state-3", "config_type": "state", "value_key": "CA", "display_value": "CA", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-state-4", "config_type": "state", "value_key": "NY", "display_value": "NY", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-state-5", "config_type": "state", "value_key": "FL", "display_value": "FL", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-lob-1", "config_type": "lob", "value_key": "Individual", "display_value": "Individual", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-lob-2", "config_type": "lob", "value_key": "Group", "display_value": "Group", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-lob-3", "config_type": "lob", "value_key": "Large Group", "display_value": "Large Group", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-frequency-1", "config_type": "frequency", "value_key": "Monthly", "display_value": "Monthly", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-frequency-2", "config_type": "frequency", "value_key": "Quarterly", "display_value": "Quarterly", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-frequency-3", "config_type": "frequency", "value_key": "Annual", "display_value": "Annual", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-frequency-4", "config_type": "frequency", "value_key": "Ad Hoc", "display_value": "Ad Hoc", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-filing-1", "config_type": "filingBasis", "value_key": "Calendar", "display_value": "Calendar", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-filing-2", "config_type": "filingBasis", "value_key": "Fiscal", "display_value": "Fiscal", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-channel-1", "config_type": "submissionChannel", "value_key": "MANUAL", "display_value": "MANUAL", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-channel-2", "config_type": "submissionChannel", "value_key": "API", "display_value": "API", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-channel-3", "config_type": "submissionChannel", "value_key": "EMAIL", "display_value": "EMAIL", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-reg-1", "config_type": "regulatoryBody", "value_key": "SEC", "display_value": "SEC", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-reg-2", "config_type": "regulatoryBody", "value_key": "FINRA", "display_value": "FINRA", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-reg-3", "config_type": "regulatoryBody", "value_key": "CFTC", "display_value": "CFTC", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-reg-4", "config_type": "regulatoryBody", "value_key": "OCC", "display_value": "OCC", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
            {"id": "cfg-reg-5", "config_type": "regulatoryBody", "value_key": "FDIC", "display_value": "FDIC", "start_date": "2024-01-01", "end_date": None, "created_by": "admin-1", "created_at": "2026-01-01T00:00:00Z", "is_active": 1},
        ],
        "sla_profiles": [
            {"id": "sla-1", "code": "STANDARD", "name": "Standard SLA", "description": "15 days review, 30 days submission", "review_days": 15, "submission_days": 30, "active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
            {"id": "sla-2", "code": "EXPEDITED", "name": "Express SLA", "description": "7 days review, 15 days submission", "review_days": 7, "submission_days": 15, "active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
            {"id": "sla-3", "code": "EXTENDED", "name": "Extended SLA", "description": "30 days review, 60 days submission", "review_days": 30, "submission_days": 60, "active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
        ],
        "holidays": [
            {"id": "holiday-1", "calendar_code": "US_MN", "market_state": "MN", "name": "New Year's Day", "holiday_date": "2026-01-01", "is_recurring": 1, "is_active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
            {"id": "holiday-2", "calendar_code": "US_MN", "market_state": "MN", "name": "Independence Day", "holiday_date": "2026-07-04", "is_recurring": 1, "is_active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
        ],
        "role_scopes": [
            {"id": "role-1", "principal": "analyst-1", "role": "ANALYST", "lob": "Medicaid", "state": "-", "submission_state": "-", "is_active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
            {"id": "role-2", "principal": "analyst-2", "role": "ANALYST", "lob": "Exchange", "state": "-", "submission_state": "-", "is_active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
            {"id": "role-3", "principal": "manager-1", "role": "MANAGER", "lob": "-", "state": "-", "submission_state": "-", "is_active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
        ],
        "role_assignments": [build_local_dev_admin_role_assignment_record(settings)],
        "notification_rules": [
            {"id": "rule-1", "code": "TASK_OVERDUE_EMAIL", "name": "Task Overdue Email", "trigger_event": "TASK_OVERDUE", "channel": "EMAIL", "recipients": "manager-1@example.com", "enabled": 1, "is_active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
        ],
        "email_templates": [
            {"id": "TMPL-DEFAULT", "name": "Default Approval Request", "subject": "Approval Required: {{REPORT_NAME}} - {{PERIOD}}", "logo_url": "", "brand_color": "#2d8b5f", "blocks_json": build_default_email_blocks(), "is_default": 1, "created_by": "System", "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z", "is_active": 1},
        ],
    }
