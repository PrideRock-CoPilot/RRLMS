from __future__ import annotations

from pathlib import Path

from ..config import Settings


REPORT_QUERY_ROOT = Path(__file__).resolve().parent.parent / "sql" / "report_queries"
LOCAL_DEV_ADMIN_USER_ID = "admin-1"
LOCAL_DEV_ADMIN_ROLE_ASSIGNMENT_ID = "assignment-local-dev-admin"
LOCAL_DEV_ADMIN_CREATED_AT = "2026-01-01T00:00:00Z"


def _resolve_local_dev_admin_name(settings: Settings | None) -> str:
    if settings and settings.local_dev_user_name.strip():
        return settings.local_dev_user_name.strip()
    return "Admin User"


def _resolve_local_dev_admin_email(settings: Settings | None) -> str:
    if settings and settings.local_dev_user_email.strip():
        return settings.local_dev_user_email.strip().lower()
    return "admin-1@rrlms.local"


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


def _load_report_query(file_name: str) -> str:
    return (REPORT_QUERY_ROOT / file_name).read_text(encoding="utf-8").strip()


def build_seed_payload(settings: Settings | None = None) -> dict[str, list[dict[str, object]]]:
    default_email_blocks = [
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

    return {
        "users": [
            build_local_dev_admin_user_record(settings),
            {
                "id": "manager-1",
                "name": "Sarah Johnson",
                "email": "sarah.johnson@rrlms.local",
                "role": "MANAGER",
                "is_active": 1,
                "created_at": "2026-01-01T00:00:00Z",
                "updated_at": "2026-01-01T00:00:00Z",
            },
            {
                "id": "analyst-1",
                "name": "Mike Chen",
                "email": "mike.chen@rrlms.local",
                "role": "ANALYST",
                "is_active": 1,
                "created_at": "2026-01-01T00:00:00Z",
                "updated_at": "2026-01-01T00:00:00Z",
            },
            {
                "id": "analyst-2",
                "name": "Emily Davis",
                "email": "emily.davis@rrlms.local",
                "role": "ANALYST",
                "is_active": 1,
                "created_at": "2026-01-01T00:00:00Z",
                "updated_at": "2026-01-01T00:00:00Z",
            },
            {
                "id": "reviewer-1",
                "name": "John Smith",
                "email": "john.smith@rrlms.local",
                "role": "REVIEWER",
                "is_active": 1,
                "created_at": "2026-01-01T00:00:00Z",
                "updated_at": "2026-01-01T00:00:00Z",
            },
            {
                "id": "owner-1",
                "name": "Business Owner",
                "email": "owner-1@rrlms.local",
                "role": "BUSINESS_OWNER",
                "is_active": 1,
                "created_at": "2026-01-01T00:00:00Z",
                "updated_at": "2026-01-01T00:00:00Z",
            },
            {
                "id": "compliance-1",
                "name": "Compliance User",
                "email": "compliance-1@rrlms.local",
                "role": "COMPLIANCE",
                "is_active": 1,
                "created_at": "2026-01-01T00:00:00Z",
                "updated_at": "2026-01-01T00:00:00Z",
            },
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
        "role_assignments": [
            build_local_dev_admin_role_assignment_record(settings),
        ],
        "notification_rules": [
            {"id": "rule-1", "code": "TASK_OVERDUE_EMAIL", "name": "Task Overdue Email", "trigger_event": "TASK_OVERDUE", "channel": "EMAIL", "recipients": "manager-1@example.com", "enabled": 1, "is_active": 1, "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
        ],
        "email_templates": [
            {"id": "TMPL-DEFAULT", "name": "Default Approval Request", "subject": "Approval Required: {{REPORT_NAME}} - {{PERIOD}}", "logo_url": "", "brand_color": "#2d8b5f", "blocks_json": default_email_blocks, "is_default": 1, "created_by": "System", "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z", "is_active": 1},
        ],
        "report_definitions": [
            {
                "id": "RPT-001",
                "report_name": "Monthly Enrollment Report",
                "payor": "Medicaid",
                "state": "MN",
                "lob": "Individual",
                "regulatory_body": "SEC",
                "frequency": "Monthly",
                "due_day": 15,
                "sla_profile_id": "sla-1",
                "description": "Monthly enrollment statistics and member data",
                "submission_channel": "API",
                "selected_layout_template_id": "TMPL-001",
                "report_formats_json": ["Excel", "CSV", "PDF"],
                "approval_path_json": [
                    {"step_order": 1, "step_name": "Analyst Review", "approver_role": "Analyst", "approver_name": "Mike Chen", "approver_email": "mike.chen@rrlms.local", "is_required": True, "send_email": False, "email_template_id": "TMPL-DEFAULT", "email_sent_at": None, "approval_link": None},
                    {"step_order": 2, "step_name": "Manager Approval", "approver_role": "Manager", "approver_name": "Sarah Johnson", "approver_email": "sarah.johnson@rrlms.local", "is_required": True, "send_email": False, "email_template_id": "TMPL-DEFAULT", "email_sent_at": None, "approval_link": None},
                    {"step_order": 3, "step_name": "Compliance Review", "approver_role": "Compliance Officer", "approver_name": "Emily Davis", "approver_email": "emily.davis@rrlms.local", "is_required": True, "send_email": False, "email_template_id": "TMPL-DEFAULT", "email_sent_at": None, "approval_link": None},
                ],
                "workflow_timeline_json": {"analyst_start_days": 7, "manager_review_days": 3, "compliance_review_days": 2, "final_approval_days": 2, "buffer_days": 1},
                "email_template_id": "TMPL-DEFAULT",
                "is_active": 1,
                "created_at": "2026-01-15T00:00:00Z",
                "created_by": "Sarah Johnson",
                "updated_at": "2026-01-15T00:00:00Z",
                "updated_by": "Sarah Johnson",
                "deactivated_at": None,
                "deactivated_by": None,
            },
            {
                "id": "RPT-002",
                "report_name": "Quarterly Financial Summary",
                "payor": "Medicare",
                "state": "TX",
                "lob": "Group",
                "regulatory_body": "FINRA",
                "frequency": "Quarterly",
                "due_day": 30,
                "sla_profile_id": "sla-2",
                "description": "Quarterly financial performance and metrics",
                "submission_channel": "EMAIL",
                "selected_layout_template_id": "TMPL-003",
                "report_formats_json": ["Excel", "PDF"],
                "approval_path_json": [
                    {"step_order": 1, "step_name": "Financial Analyst Review", "approver_role": "Analyst", "approver_name": "John Smith", "approver_email": "john.smith@rrlms.local", "is_required": True, "send_email": False, "email_template_id": "TMPL-DEFAULT", "email_sent_at": None, "approval_link": None},
                    {"step_order": 2, "step_name": "CFO Approval", "approver_role": "Manager", "approver_name": "Sarah Johnson", "approver_email": "sarah.johnson@rrlms.local", "is_required": True, "send_email": False, "email_template_id": "TMPL-DEFAULT", "email_sent_at": None, "approval_link": None},
                ],
                "workflow_timeline_json": {"analyst_start_days": 10, "manager_review_days": 5, "compliance_review_days": 0, "final_approval_days": 3, "buffer_days": 2},
                "email_template_id": "TMPL-DEFAULT",
                "is_active": 1,
                "created_at": "2026-01-20T00:00:00Z",
                "created_by": "Mike Chen",
                "updated_at": "2026-02-10T00:00:00Z",
                "updated_by": "Sarah Johnson",
                "deactivated_at": None,
                "deactivated_by": None,
            },
            {
                "id": "RPT-003",
                "report_name": "Annual Compliance Review",
                "payor": "Exchange",
                "state": "CA",
                "lob": "Large Group",
                "regulatory_body": "CFTC",
                "frequency": "Annually",
                "due_day": 31,
                "sla_profile_id": "sla-3",
                "description": "Annual compliance and regulatory review",
                "submission_channel": "MANUAL",
                "selected_layout_template_id": "TMPL-004",
                "report_formats_json": ["PDF", "Word"],
                "approval_path_json": [
                    {"step_order": 1, "step_name": "Compliance Analyst Review", "approver_role": "Analyst", "approver_name": "Emily Davis", "approver_email": "emily.davis@rrlms.local", "is_required": True, "send_email": False, "email_template_id": "TMPL-DEFAULT", "email_sent_at": None, "approval_link": None},
                    {"step_order": 2, "step_name": "Legal Review", "approver_role": "Legal Counsel", "approver_name": "Robert Williams", "approver_email": "robert.williams@rrlms.local", "is_required": True, "send_email": False, "email_template_id": "TMPL-DEFAULT", "email_sent_at": None, "approval_link": None},
                    {"step_order": 3, "step_name": "Executive Approval", "approver_role": "Executive", "approver_name": "Sarah Johnson", "approver_email": "sarah.johnson@rrlms.local", "is_required": True, "send_email": False, "email_template_id": "TMPL-DEFAULT", "email_sent_at": None, "approval_link": None},
                ],
                "workflow_timeline_json": {"analyst_start_days": 20, "manager_review_days": 5, "compliance_review_days": 5, "final_approval_days": 5, "buffer_days": 3},
                "email_template_id": "TMPL-DEFAULT",
                "is_active": 1,
                "created_at": "2026-02-01T00:00:00Z",
                "created_by": "Emily Davis",
                "updated_at": "2026-02-01T00:00:00Z",
                "updated_by": "Emily Davis",
                "deactivated_at": None,
                "deactivated_by": None,
            },
            {
                "id": "RPT-004",
                "report_name": "Claims Analysis Report",
                "payor": "Medicaid",
                "state": "NY",
                "lob": "Individual",
                "regulatory_body": "OCC",
                "frequency": "Monthly",
                "due_day": 10,
                "sla_profile_id": "sla-1",
                "description": "Monthly claims processing and analysis",
                "submission_channel": "API",
                "selected_layout_template_id": "TMPL-005",
                "report_formats_json": ["Excel", "CSV"],
                "approval_path_json": [
                    {"step_order": 1, "step_name": "Claims Analyst Review", "approver_role": "Analyst", "approver_name": "John Smith", "approver_email": "john.smith@rrlms.local", "is_required": True, "send_email": False, "email_template_id": "TMPL-DEFAULT", "email_sent_at": None, "approval_link": None},
                    {"step_order": 2, "step_name": "Manager Approval", "approver_role": "Manager", "approver_name": "Mike Chen", "approver_email": "mike.chen@rrlms.local", "is_required": True, "send_email": False, "email_template_id": "TMPL-DEFAULT", "email_sent_at": None, "approval_link": None},
                ],
                "workflow_timeline_json": {"analyst_start_days": 5, "manager_review_days": 3, "compliance_review_days": 0, "final_approval_days": 2, "buffer_days": 1},
                "email_template_id": "TMPL-DEFAULT",
                "is_active": 1,
                "created_at": "2026-02-10T00:00:00Z",
                "created_by": "John Smith",
                "updated_at": "2026-02-10T00:00:00Z",
                "updated_by": "John Smith",
                "deactivated_at": None,
                "deactivated_by": None,
            },
            {
                "id": "RPT-005",
                "report_name": "Provider Network Update",
                "payor": "Medicare",
                "state": "FL",
                "lob": "Group",
                "regulatory_body": "FDIC",
                "frequency": "Quarterly",
                "due_day": 15,
                "sla_profile_id": "sla-2",
                "description": "Quarterly provider network status update",
                "submission_channel": "EMAIL",
                "selected_layout_template_id": "TMPL-006",
                "report_formats_json": ["Excel"],
                "approval_path_json": [
                    {"step_order": 1, "step_name": "Network Analyst Review", "approver_role": "Analyst", "approver_name": "Mike Chen", "approver_email": "mike.chen@rrlms.local", "is_required": True, "send_email": False, "email_template_id": "TMPL-DEFAULT", "email_sent_at": None, "approval_link": None},
                ],
                "workflow_timeline_json": {"analyst_start_days": 7, "manager_review_days": 2, "compliance_review_days": 0, "final_approval_days": 0, "buffer_days": 1},
                "email_template_id": "TMPL-DEFAULT",
                "is_active": 0,
                "created_at": "2026-01-05T00:00:00Z",
                "created_by": "Mike Chen",
                "updated_at": "2026-03-01T00:00:00Z",
                "updated_by": "Sarah Johnson",
                "deactivated_at": "2026-03-01T00:00:00Z",
                "deactivated_by": "Sarah Johnson",
            },
        ],
        "report_layout_templates": [
            {"id": "TMPL-001", "report_id": "RPT-001", "template_name": "Monthly Enrollment Layout", "version": "v2.1.0", "delimiter": ",", "include_headers": 1, "custom_header_row": "Member ID,Enrollment Date,Premium Amount,Plan Type", "include_footers": 1, "footer_content": "Total Records: {{RECORD_COUNT}}", "filename_pattern": "Enrollment_Report_{{YYYY}}_{{MM}}.csv", "sections_json": [{"id": "SEC-001", "section_type": "TABLE", "section_name": "Enrollment Data", "columns": [{"id": "COL-001", "column_name": "member_id", "custom_header": "Member ID", "data_type": "TEXT", "is_required": True, "max_length": "20", "description": "Unique member identifier", "validation_rules": "ALPHANUMERIC"}, {"id": "COL-002", "column_name": "enrollment_date", "custom_header": "Enrollment Date", "data_type": "DATE", "is_required": True, "max_length": "", "description": "Date of enrollment", "validation_rules": "YYYY-MM-DD"}, {"id": "COL-003", "column_name": "premium_amount", "custom_header": "Premium Amount", "data_type": "CURRENCY", "is_required": True, "max_length": "", "description": "Monthly premium", "validation_rules": "POSITIVE"}]}], "effective_date": "2026-01-01", "expiration_date": None, "created_at": "2026-01-01T10:00:00Z", "created_by": "Emily Davis", "is_active": 1},
            {"id": "TMPL-002", "report_id": "RPT-001", "template_name": "Monthly Enrollment Layout", "version": "v1.0.0", "delimiter": ",", "include_headers": 1, "custom_header_row": "Member ID,Enrollment Date", "include_footers": 0, "footer_content": "", "filename_pattern": "Enrollment_Report_{{YYYY}}_{{MM}}.csv", "sections_json": [{"id": "SEC-001", "section_type": "TABLE", "section_name": "Enrollment Data", "columns": [{"id": "COL-001", "column_name": "member_id", "custom_header": "Member ID", "data_type": "TEXT", "is_required": True, "max_length": "20", "description": "Unique member identifier", "validation_rules": "ALPHANUMERIC"}, {"id": "COL-002", "column_name": "enrollment_date", "custom_header": "Enrollment Date", "data_type": "DATE", "is_required": True, "max_length": "", "description": "Date of enrollment", "validation_rules": "YYYY-MM-DD"}]}], "effective_date": "2025-01-01", "expiration_date": "2025-12-31", "created_at": "2025-01-01T10:00:00Z", "created_by": "Mike Chen", "is_active": 0},
            {"id": "TMPL-003", "report_id": "RPT-002", "template_name": "Quarterly Financial Layout", "version": "v1.5.2", "delimiter": ",", "include_headers": 1, "custom_header_row": "Quarter,Revenue,Expenses,Net Income,Member Count", "include_footers": 0, "footer_content": "", "filename_pattern": "Financial_Summary_{{YYYY}}_Q{{QUARTER}}.xlsx", "sections_json": [], "effective_date": "2026-01-20", "expiration_date": None, "created_at": "2026-01-20T10:00:00Z", "created_by": "Mike Chen", "is_active": 1},
            {"id": "TMPL-004", "report_id": "RPT-003", "template_name": "Annual Compliance Layout", "version": "v3.0.1", "delimiter": ",", "include_headers": 1, "custom_header_row": "Area,Status,Findings,Remediation", "include_footers": 0, "footer_content": "", "filename_pattern": "Compliance_Review_{{YYYY}}.pdf", "sections_json": [], "effective_date": "2026-02-01", "expiration_date": None, "created_at": "2026-02-01T10:00:00Z", "created_by": "Emily Davis", "is_active": 1},
            {"id": "TMPL-005", "report_id": "RPT-004", "template_name": "Claims Layout", "version": "v1.8.0", "delimiter": ",", "include_headers": 1, "custom_header_row": "Claim ID,Claim Date,Claim Amount,Processing Status,Denial Reason", "include_footers": 0, "footer_content": "", "filename_pattern": "Claims_Analysis_{{YYYY}}_{{MM}}.csv", "sections_json": [], "effective_date": "2026-02-10", "expiration_date": None, "created_at": "2026-02-10T10:00:00Z", "created_by": "John Smith", "is_active": 1},
            {"id": "TMPL-006", "report_id": "RPT-005", "template_name": "Provider Network Layout", "version": "v2.0.0", "delimiter": ",", "include_headers": 1, "custom_header_row": "Provider ID,Provider Name,Specialty,Network Status", "include_footers": 0, "footer_content": "", "filename_pattern": "Provider_Network_{{YYYY}}_Q{{QUARTER}}.xlsx", "sections_json": [], "effective_date": "2026-01-05", "expiration_date": None, "created_at": "2026-01-05T10:00:00Z", "created_by": "Mike Chen", "is_active": 1},
        ],
        "report_sql_queries": [
            {"id": "SQL-001", "report_id": "RPT-001", "query_text": _load_report_query("monthly_enrollment_report_v2.sql"), "version": "v2.0.0", "change_description": "Added premium_amount column per regulatory requirement", "created_at": "2026-03-01T09:00:00Z", "created_by": "Mike Chen", "is_active": 1},
            {"id": "SQL-002", "report_id": "RPT-001", "query_text": _load_report_query("monthly_enrollment_report_v1.sql"), "version": "v1.0.0", "change_description": "Initial query", "created_at": "2025-01-15T10:00:00Z", "created_by": "Sarah Johnson", "is_active": 0},
            {"id": "SQL-003", "report_id": "RPT-002", "query_text": _load_report_query("quarterly_financial_summary_v1.sql"), "version": "v1.0.0", "change_description": "Initial query", "created_at": "2026-01-20T10:00:00Z", "created_by": "Mike Chen", "is_active": 1},
            {"id": "SQL-004", "report_id": "RPT-003", "query_text": _load_report_query("annual_compliance_review_v1.sql"), "version": "v1.0.0", "change_description": "Initial query", "created_at": "2026-02-01T10:00:00Z", "created_by": "Emily Davis", "is_active": 1},
            {"id": "SQL-005", "report_id": "RPT-004", "query_text": _load_report_query("claims_analysis_report_v1.sql"), "version": "v1.0.0", "change_description": "Initial query", "created_at": "2026-02-10T10:00:00Z", "created_by": "John Smith", "is_active": 1},
            {"id": "SQL-006", "report_id": "RPT-005", "query_text": _load_report_query("provider_network_update_v1.sql"), "version": "v1.0.0", "change_description": "Initial query", "created_at": "2026-01-05T10:00:00Z", "created_by": "Mike Chen", "is_active": 1},
        ],
        "report_storage_links": [
            {"id": "LINK-001", "report_id": "RPT-001", "link_type": "SHAREPOINT", "link_url": "https://company.sharepoint.com/sites/regulatory/reports/monthly-enrollment", "link_name": "Report Archive - SharePoint", "description": "Historical reports and supporting documentation", "created_at": "2026-01-15T10:00:00Z", "is_active": 1},
        ],
        "report_notes": [
            {"id": "NOTE-001", "report_id": "RPT-001", "content": "This report requires special validation for leap year dates in February submissions.", "author": "Emily Davis", "created_at": "2026-02-01T14:30:00Z", "is_pinned": 1, "is_active": 1},
        ],
        "report_comments": [
            {"id": "CMT-001", "report_id": "RPT-001", "tab_context": "layout", "content": "Updated the layout to include new Premium Amount column per regulatory requirement.", "author": "Mike Chen", "author_role": "Analyst", "created_at": "2026-03-01T09:15:00Z", "is_active": 1},
            {"id": "CMT-002", "report_id": "RPT-001", "tab_context": "sql", "content": "Modified SQL query to add premium_amount field.", "author": "Mike Chen", "author_role": "Analyst", "created_at": "2026-03-01T09:20:00Z", "is_active": 1},
        ],
        "submission_instances": [
            {"id": "SUB-2026-001", "submission_id": "SUB-2026-001", "report_id": "RPT-001", "report_name": "Monthly Enrollment Report", "payor": "Medicaid", "state": "MN", "lob": "Individual", "regulatory_body": "SEC", "frequency": "Monthly", "period_start": "2026-01-01", "period_end": "2026-01-31", "workflow_state": "ANALYST_PRODUCTION", "internal_data_ready": "2026-02-05", "idd": "2026-02-10", "due_to_plan": "2026-02-12", "due_to_state": "2026-02-15", "submitted_date": None, "assigned_analyst": "Mike Chen", "risk_level": "NORMAL", "days_until_due": 8, "report_format": "Excel", "layout_version": "v2.1.0", "status": "Open", "created_at": "2026-01-15T00:00:00Z", "created_by": "Mike Chen", "updated_at": "2026-02-07T00:00:00Z", "is_active": 1},
            {"id": "SUB-2026-002", "submission_id": "SUB-2026-002", "report_id": "RPT-001", "report_name": "Monthly Enrollment Report", "payor": "Medicaid", "state": "MN", "lob": "Individual", "regulatory_body": "SEC", "frequency": "Monthly", "period_start": "2026-02-01", "period_end": "2026-02-28", "workflow_state": "REGULATORY_REVIEW", "internal_data_ready": "2026-03-05", "idd": "2026-03-10", "due_to_plan": "2026-03-12", "due_to_state": "2026-03-15", "submitted_date": None, "assigned_analyst": "Emily Davis", "risk_level": "NORMAL", "days_until_due": 35, "report_format": "CSV", "layout_version": "v2.1.0", "status": "Open", "created_at": "2026-02-01T00:00:00Z", "created_by": "Emily Davis", "updated_at": "2026-03-08T00:00:00Z", "is_active": 1},
            {"id": "SUB-2026-003", "submission_id": "SUB-2026-003", "report_id": "RPT-001", "report_name": "Monthly Enrollment Report", "payor": "Medicaid", "state": "MN", "lob": "Individual", "regulatory_body": "SEC", "frequency": "Monthly", "period_start": "2026-03-01", "period_end": "2026-03-31", "workflow_state": "BUSINESS_OWNER_REVIEW", "internal_data_ready": "2026-04-05", "idd": "2026-04-10", "due_to_plan": "2026-04-12", "due_to_state": "2026-04-15", "submitted_date": None, "assigned_analyst": "John Smith", "risk_level": "AT_RISK", "days_until_due": 3, "report_format": "Excel", "layout_version": "v2.1.0", "status": "Open", "created_at": "2026-03-01T00:00:00Z", "created_by": "John Smith", "updated_at": "2026-04-12T00:00:00Z", "is_active": 1},
            {"id": "SUB-2026-004", "submission_id": "SUB-2026-004", "report_id": "RPT-002", "report_name": "Quarterly Financial Summary", "payor": "Medicare", "state": "TX", "lob": "Group", "regulatory_body": "FINRA", "frequency": "Quarterly", "period_start": "2026-01-01", "period_end": "2026-03-31", "workflow_state": "SUBMITTED", "internal_data_ready": "2026-04-10", "idd": "2026-04-20", "due_to_plan": "2026-04-25", "due_to_state": "2026-04-30", "submitted_date": "2026-04-28", "assigned_analyst": "Sarah Johnson", "risk_level": "COMPLETED", "days_until_due": -2, "report_format": "Excel", "layout_version": "v1.5.2", "status": "Completed", "created_at": "2026-01-01T00:00:00Z", "created_by": "Sarah Johnson", "updated_at": "2026-04-28T00:00:00Z", "is_active": 1},
            {"id": "SUB-2026-005", "submission_id": "SUB-2026-005", "report_id": "RPT-003", "report_name": "Annual Compliance Review", "payor": "Exchange", "state": "CA", "lob": "Large Group", "regulatory_body": "CFTC", "frequency": "Annually", "period_start": "2025-01-01", "period_end": "2025-12-31", "workflow_state": "ANALYST_PRODUCTION", "internal_data_ready": "2026-01-20", "idd": "2026-01-25", "due_to_plan": "2026-01-28", "due_to_state": "2026-01-31", "submitted_date": None, "assigned_analyst": "Mike Chen", "risk_level": "OVERDUE", "days_until_due": -48, "report_format": "PDF", "layout_version": "v3.0.1", "status": "Overdue", "created_at": "2025-12-01T00:00:00Z", "created_by": "Mike Chen", "updated_at": "2026-01-31T00:00:00Z", "is_active": 1},
            {"id": "SUB-2026-006", "submission_id": "SUB-2026-006", "report_id": "RPT-004", "report_name": "Claims Analysis Report", "payor": "Medicaid", "state": "NY", "lob": "Individual", "regulatory_body": "OCC", "frequency": "Monthly", "period_start": "2026-01-01", "period_end": "2026-01-31", "workflow_state": "SUBMITTED", "internal_data_ready": "2026-02-03", "idd": "2026-02-07", "due_to_plan": "2026-02-08", "due_to_state": "2026-02-10", "submitted_date": "2026-02-09", "assigned_analyst": "Emily Davis", "risk_level": "COMPLETED", "days_until_due": -28, "report_format": "Excel", "layout_version": "v1.8.0", "status": "Completed", "created_at": "2026-01-01T00:00:00Z", "created_by": "Emily Davis", "updated_at": "2026-02-09T00:00:00Z", "is_active": 1},
            {"id": "SUB-2026-007", "submission_id": "SUB-2026-007", "report_id": "RPT-004", "report_name": "Claims Analysis Report", "payor": "Medicaid", "state": "NY", "lob": "Individual", "regulatory_body": "OCC", "frequency": "Monthly", "period_start": "2026-02-01", "period_end": "2026-02-28", "workflow_state": "REGULATORY_REVIEW", "internal_data_ready": "2026-03-03", "idd": "2026-03-07", "due_to_plan": "2026-03-08", "due_to_state": "2026-03-10", "submitted_date": None, "assigned_analyst": "John Smith", "risk_level": "NORMAL", "days_until_due": 22, "report_format": "CSV", "layout_version": "v1.8.0", "status": "Open", "created_at": "2026-02-01T00:00:00Z", "created_by": "John Smith", "updated_at": "2026-03-05T00:00:00Z", "is_active": 1},
            {"id": "SUB-2026-008", "submission_id": "SUB-2026-008", "report_id": "RPT-002", "report_name": "Quarterly Financial Summary", "payor": "Medicare", "state": "TX", "lob": "Group", "regulatory_body": "FINRA", "frequency": "Quarterly", "period_start": "2026-04-01", "period_end": "2026-06-30", "workflow_state": "ANALYST_PRODUCTION", "internal_data_ready": "2026-07-10", "idd": "2026-07-20", "due_to_plan": "2026-07-25", "due_to_state": "2026-07-30", "submitted_date": None, "assigned_analyst": "Sarah Johnson", "risk_level": "NORMAL", "days_until_due": 132, "report_format": "Excel", "layout_version": "v1.5.2", "status": "Open", "created_at": "2026-04-01T00:00:00Z", "created_by": "Sarah Johnson", "updated_at": "2026-04-01T00:00:00Z", "is_active": 1},
        ],
        "submission_tasks": [
            {"id": "TASK-001", "submission_id": "SUB-2026-001", "task_name": "Data Extraction and Validation", "status": "COMPLETED", "assignee": "Mike Chen", "due_date": "2026-03-05", "created_at": "2026-03-01T09:00:00Z", "completed_at": "2026-03-04T16:30:00Z", "description": "Extract enrollment data from warehouse and validate against business rules", "is_active": 1},
            {"id": "TASK-002", "submission_id": "SUB-2026-001", "task_name": "Report Generation", "status": "COMPLETED", "assignee": "Mike Chen", "due_date": "2026-03-08", "created_at": "2026-03-04T16:30:00Z", "completed_at": "2026-03-07T14:15:00Z", "description": "Generate final report package in required format", "is_active": 1},
            {"id": "TASK-003", "submission_id": "SUB-2026-001", "task_name": "Manager Review", "status": "IN_PROGRESS", "assignee": "Sarah Johnson", "due_date": "2026-03-12", "created_at": "2026-03-07T14:15:00Z", "completed_at": None, "description": "Review report for accuracy and completeness", "is_active": 1},
            {"id": "TASK-004", "submission_id": "SUB-2026-001", "task_name": "Compliance Review", "status": "TODO", "assignee": "Emily Davis", "due_date": "2026-03-14", "created_at": "2026-03-07T14:15:00Z", "completed_at": None, "description": "Verify compliance with regulatory requirements", "is_active": 1},
        ],
        "submission_artifacts": [
            {"id": "ART-001", "submission_id": "SUB-2026-001", "artifact_name": "Monthly_Enrollment_Report_Feb2026.xlsx", "artifact_url": "https://storage.example.com/reports/monthly_enrollment_feb2026.xlsx", "artifact_type": "REPORT_PACKAGE", "version": "v1.0", "uploaded_by": "Mike Chen", "uploaded_at": "2026-03-07T14:15:00Z", "file_size": "2.4 MB", "status": "Active", "is_active": 1},
            {"id": "ART-002", "submission_id": "SUB-2026-001", "artifact_name": "Data_Validation_Report.pdf", "artifact_url": "https://storage.example.com/reports/validation_report.pdf", "artifact_type": "SUPPORTING_DOC", "version": "v1.0", "uploaded_by": "Mike Chen", "uploaded_at": "2026-03-04T16:45:00Z", "file_size": "856 KB", "status": "Active", "is_active": 1},
        ],
        "submission_approvals": [
            {"id": "APR-001", "submission_id": "SUB-2026-001", "step_order": 1, "step_name": "Analyst Review", "approver_name": "Mike Chen", "approver_role": "Analyst", "status": "Approved", "approved_at": "2026-03-07T14:15:00Z", "comments": "Data validated and report generated successfully", "is_active": 1},
            {"id": "APR-002", "submission_id": "SUB-2026-001", "step_order": 2, "step_name": "Manager Approval", "approver_name": "Sarah Johnson", "approver_role": "Manager", "status": "Pending", "approved_at": None, "comments": "", "is_active": 1},
            {"id": "APR-003", "submission_id": "SUB-2026-001", "step_order": 3, "step_name": "Compliance Review", "approver_name": "Emily Davis", "approver_role": "Compliance Officer", "status": "Pending", "approved_at": None, "comments": "", "is_active": 1},
            {"id": "APR-004", "submission_id": "SUB-2026-002", "step_order": 1, "step_name": "Analyst Review", "approver_name": "Mike Chen", "approver_role": "Analyst", "status": "Approved", "approved_at": "2026-02-12T10:30:00Z", "comments": "Data validated and ready for manager review", "is_active": 1},
            {"id": "APR-005", "submission_id": "SUB-2026-002", "step_order": 2, "step_name": "Manager Approval", "approver_name": "Sarah Johnson", "approver_role": "Manager", "status": "Approved", "approved_at": "2026-02-12T14:15:00Z", "comments": "Approved for compliance review", "is_active": 1},
            {"id": "APR-006", "submission_id": "SUB-2026-003", "step_order": 1, "step_name": "Analyst Review", "approver_name": "Mike Chen", "approver_role": "Analyst", "status": "Pending", "approved_at": None, "comments": "", "is_active": 1},
            {"id": "APR-007", "submission_id": "SUB-2026-004", "step_order": 1, "step_name": "Compliance Analyst Review", "approver_name": "Emily Davis", "approver_role": "Analyst", "status": "Rejected", "approved_at": "2026-03-10T13:20:00Z", "comments": "Missing required documentation for Section 3.2", "is_active": 1},
            {"id": "APR-008", "submission_id": "SUB-2026-005", "step_order": 1, "step_name": "Claims Analyst Review", "approver_name": "John Smith", "approver_role": "Analyst", "status": "Approved", "approved_at": "2026-03-16T10:15:00Z", "comments": "Claims data verified", "is_active": 1},
            {"id": "APR-009", "submission_id": "SUB-2026-005", "step_order": 2, "step_name": "Manager Approval", "approver_name": "Mike Chen", "approver_role": "Manager", "status": "Pending", "approved_at": None, "comments": "", "is_active": 1},
        ],
        "submission_comments": [
            {"id": "SCMT-001", "submission_id": "SUB-2026-001", "author": "Mike Chen", "author_role": "Analyst", "content": "Report package completed. All data validation checks passed. Ready for manager review.", "created_at": "2026-03-07T14:20:00Z", "is_active": 1},
            {"id": "SCMT-002", "submission_id": "SUB-2026-001", "author": "Sarah Johnson", "author_role": "Manager", "content": "Reviewing the report. Will provide feedback by EOD.", "created_at": "2026-03-10T09:30:00Z", "is_active": 1},
        ],
        "submission_activity": [
            {"id": "ACT-001", "submission_id": "SUB-2026-001", "action": "Submission Created", "actor": "Mike Chen", "timestamp": "2026-03-01T09:00:00Z", "details": "Initial submission created for Feb 2026 reporting period", "is_active": 1},
            {"id": "ACT-002", "submission_id": "SUB-2026-001", "action": "Task Completed", "actor": "Mike Chen", "timestamp": "2026-03-04T16:30:00Z", "details": "Completed: Data Extraction and Validation", "is_active": 1},
            {"id": "ACT-003", "submission_id": "SUB-2026-001", "action": "Task Completed", "actor": "Mike Chen", "timestamp": "2026-03-07T14:15:00Z", "details": "Completed: Report Generation", "is_active": 1},
            {"id": "ACT-004", "submission_id": "SUB-2026-001", "action": "Artifact Uploaded", "actor": "Mike Chen", "timestamp": "2026-03-07T14:15:00Z", "details": "Uploaded: Monthly_Enrollment_Report_Feb2026.xlsx", "is_active": 1},
            {"id": "ACT-005", "submission_id": "SUB-2026-001", "action": "Approval Step Completed", "actor": "Mike Chen", "timestamp": "2026-03-07T14:15:00Z", "details": "Approved: Analyst Review", "is_active": 1},
            {"id": "ACT-006", "submission_id": "SUB-2026-001", "action": "Workflow Advanced", "actor": "System", "timestamp": "2026-03-07T14:15:00Z", "details": "Workflow state changed to REGULATORY_REVIEW", "is_active": 1},
        ],
        "export_jobs": [
            {"id": "JOB-001", "requested_at": "2026-03-02T00:49:37Z", "job_type": "operational", "format": "CSV", "status": "COMPLETED", "runs": 5, "requested_by": "admin-1", "download_url": "https://downloads.example.com/operational.csv", "is_active": 1},
            {"id": "JOB-002", "requested_at": "2026-03-01T23:30:15Z", "job_type": "compliance", "format": "XLSX", "status": "COMPLETED", "runs": 3, "requested_by": "admin-1", "download_url": "https://downloads.example.com/compliance.xlsx", "is_active": 1},
            {"id": "JOB-003", "requested_at": "2026-02-28T10:15:42Z", "job_type": "risk", "format": "PDF", "status": "COMPLETED", "runs": 2, "requested_by": "manager-1", "download_url": "https://downloads.example.com/risk.pdf", "is_active": 1},
        ],
    }
