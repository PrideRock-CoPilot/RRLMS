# Breadcrumbs: backend > app > sql > table config entries
# Purpose: Define the raw table metadata entries consumed by the table-config module.
# Public contract: Exports concise lakebase and lakehouse table entry lists for table-config assembly.

LAKEBASE_TABLE_ENTRIES = [
    ("users", "USERS", "System users and roles"),
    ("config_values", "CONFIG_VALUES", "Application configuration settings"),
    ("sla_profiles", "SLA_PROFILES", "SLA configuration profiles"),
    ("holidays", "HOLIDAYS", "Holiday calendar for business day calculations"),
    ("role_scopes", "ROLE_SCOPES", "Role-based access control scopes"),
    ("role_assignments", "ROLE_ASSIGNMENTS", "User and group role assignments"),
    ("access_requests", "ACCESS_REQUESTS", "User access requests for approval"),
    ("user_agreements", "USER_AGREEMENTS", "Terms of service and user agreement documents"),
    ("user_agreement_acceptance", "USER_AGREEMENT_ACCEPTANCE", "User acceptance records for agreements"),
    ("notification_rules", "NOTIFICATION_RULES", "Notification routing configuration"),
    ("notification_events", "NOTIFICATION_EVENTS", "Notification event definitions"),
    ("notification_delivery_attempts", "NOTIFICATION_DELIVERY_ATTEMPTS", "Notification provider delivery attempts"),
    ("email_templates", "EMAIL_TEMPLATES", "Email notification templates"),
    ("approval_policy_definitions", "APPROVAL_POLICY_DEFINITIONS", "Native approval policy definitions"),
    ("report_definitions", "REPORT_DEFINITIONS", "Report catalog and metadata"),
    ("report_layout_templates", "REPORT_LAYOUT_TEMPLATES", "Report layout templates"),
    ("report_sql_queries", "REPORT_SQL_QUERIES", "Report SQL query definitions"),
    ("report_storage_links", "REPORT_STORAGE_LINKS", "Report file storage references"),
    ("submission_instances", "SUBMISSION_INSTANCES", "Submission lifecycle instances"),
    ("submission_tasks", "SUBMISSION_TASKS", "Submission workflow tasks"),
    ("submission_artifacts", "SUBMISSION_ARTIFACTS", "Submission file artifacts"),
    ("submission_approvals", "SUBMISSION_APPROVALS", "Legacy approval workflow tracking"),
    ("submission_approval_groups", "SUBMISSION_APPROVAL_GROUPS", "Submission approval runtime group state"),
    ("submission_approval_assignments", "SUBMISSION_APPROVAL_ASSIGNMENTS", "Submission approval runtime assignments"),
    ("submission_approval_actions", "SUBMISSION_APPROVAL_ACTIONS", "Submission approval immutable action timeline"),
    ("review_link_tokens", "REVIEW_LINK_TOKENS", "Secure review-link token state"),
    ("submission_actions", "SUBMISSION_ACTIONS", "Submission action history"),
]

LAKEHOUSE_TABLE_ENTRIES = [
    ("audit_log", "AUDIT_LOG", "Audit trail for all operations"),
    ("submission_activity", "SUBMISSION_ACTIVITY", "Submission activity event stream"),
    ("submission_comments", "SUBMISSION_COMMENTS", "Submission discussion comments"),
    ("report_notes", "REPORT_NOTES", "Report collaboration notes"),
    ("report_comments", "REPORT_COMMENTS", "Report discussion comments"),
    ("export_jobs", "EXPORT_JOBS", "Data export job tracking"),
    ("export_artifacts", "EXPORT_ARTIFACTS", "Export output artifacts"),
]
