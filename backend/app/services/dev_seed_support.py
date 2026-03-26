# Breadcrumbs: backend > app > services > dev seed support
# Purpose: Hold shared constants and helper builders for local development seed payloads.
# Public contract: Exports shared dev-seed builders used by the dev_seed entrypoint and domain payload modules.
from __future__ import annotations

from pathlib import Path

from ..config import Settings


# Section: shared seed helpers

REPORT_QUERY_ROOT = Path(__file__).resolve().parent.parent / "sql" / "report_queries"
LOCAL_DEV_ADMIN_USER_ID = "admin-1"
LOCAL_DEV_ADMIN_ROLE_ASSIGNMENT_ID = "assignment-local-dev-admin"
LOCAL_DEV_ADMIN_CREATED_AT = "2026-01-01T00:00:00Z"


def build_local_dev_admin_user_record(settings: Settings | None = None) -> dict[str, object]:
    return {
        "id": LOCAL_DEV_ADMIN_USER_ID,
        "name": _resolve_local_dev_admin_name(settings),
        "email": _resolve_local_dev_admin_email(settings),
        "role": "ADMIN",
        "is_active": 1,
        "created_at": LOCAL_DEV_ADMIN_CREATED_AT,
        "updated_at": LOCAL_DEV_ADMIN_CREATED_AT,
    }


def build_local_dev_admin_role_assignment_record(
    settings: Settings | None = None,
) -> dict[str, object]:
    return {
        "id": LOCAL_DEV_ADMIN_ROLE_ASSIGNMENT_ID,
        "assignment_type": "USER",
        "principal_identifier": _resolve_local_dev_admin_email(settings),
        "role_name": "ADMIN",
        "effective_from": LOCAL_DEV_ADMIN_CREATED_AT,
        "effective_until": None,
        "reason": "Local dev launcher admin access",
        "is_active": 1,
        "created_at": LOCAL_DEV_ADMIN_CREATED_AT,
        "updated_at": LOCAL_DEV_ADMIN_CREATED_AT,
        "created_by": LOCAL_DEV_ADMIN_USER_ID,
        "updated_by": LOCAL_DEV_ADMIN_USER_ID,
    }


def load_report_query(file_name: str) -> str:
    """Read a report SQL template from the report_queries folder.

    These files are stored as display/documentation text in the
    RRLMS_REPORT_SQL_QUERIES table. They are NEVER executed as SQL.
    Named parameters use :param syntax so they cannot be accidentally
    interpolated by Python .format().
    """
    return (REPORT_QUERY_ROOT / file_name).read_text(encoding="utf-8").strip()


def build_default_email_blocks() -> list[dict[str, object]]:
    return [
        {
            "id": "block-1",
            "type": "header",
            "content": "Approval Required",
            "styles": {
                "fontSize": "28px",
                "fontWeight": "bold",
                "color": "#1f2937",
                "padding": "0 0 16px 0",
            },
        },
        {
            "id": "block-2",
            "type": "text",
            "content": "Hello {{APPROVER_NAME}},",
            "styles": {"fontSize": "16px", "padding": "0 0 16px 0"},
        },
        {
            "id": "block-3",
            "type": "text",
            "content": "You have been assigned to review and approve the following regulatory submission:",
            "styles": {"fontSize": "16px", "padding": "0 0 24px 0"},
        },
        {
            "id": "block-4",
            "type": "bulletList",
            "content": "Report: {{REPORT_NAME}}\nPeriod: {{PERIOD}}\nPayor/State: {{PAYOR}} - {{STATE}}\nDue Date: {{DUE_DATE}}",
            "styles": {"fontSize": "16px", "padding": "0 0 24px 0", "color": "#374151"},
        },
        {
            "id": "block-5",
            "type": "button",
            "content": "",
            "styles": {
                "buttonText": "Review & Approve",
                "buttonLink": "{{APPROVAL_LINK}}",
                "buttonColor": "#2d8b5f",
                "padding": "0 0 24px 0",
            },
        },
    ]


def _resolve_local_dev_admin_name(settings: Settings | None) -> str:
    if settings and settings.local_dev_user_name.strip():
        return settings.local_dev_user_name.strip()
    return "Admin User"


def _resolve_local_dev_admin_email(settings: Settings | None) -> str:
    if settings and settings.local_dev_user_email.strip():
        return settings.local_dev_user_email.strip().lower()
    return "admin-1@rrlms.local"
