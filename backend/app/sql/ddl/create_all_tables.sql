-- Breadcrumbs: backend > app > sql > ddl > create all tables
-- Purpose: Define the create all tables DDL owned by the RRLMS persistence layer.
-- Public contract: Provides the schema statement source consumed by the bootstrap and generation flows.
-- RRLMS full schema creation script
-- Section: query body

-- Generated from backend/app/sql/bootstrap.py.
-- Refresh with:
--   python scripts/generate_schema_sql.py --catalog main --schema rrlms
-- Update the catalog/schema here if your deployment target differs from main.rrlms.

CREATE SCHEMA IF NOT EXISTS main.rrlms;

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_USERS (
    id STRING PRIMARY KEY,
    name STRING NOT NULL,
    email STRING NOT NULL,
    role STRING NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at STRING NOT NULL,
    updated_at STRING NOT NULL
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_CONFIG_VALUES (
    id STRING PRIMARY KEY,
    config_type STRING NOT NULL,
    value_key STRING NOT NULL,
    display_value STRING NOT NULL,
    start_date STRING NOT NULL,
    end_date STRING,
    created_by STRING NOT NULL,
    created_at STRING NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_SLA_PROFILES (
    id STRING PRIMARY KEY,
    code STRING NOT NULL,
    name STRING NOT NULL,
    description STRING,
    review_days INTEGER NOT NULL,
    submission_days INTEGER NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    created_at STRING NOT NULL,
    updated_at STRING NOT NULL
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_HOLIDAYS (
    id STRING PRIMARY KEY,
    calendar_code STRING NOT NULL,
    market_state STRING NOT NULL,
    name STRING NOT NULL,
    holiday_date STRING NOT NULL,
    is_recurring INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at STRING NOT NULL,
    updated_at STRING NOT NULL
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_ROLE_SCOPES (
    id STRING PRIMARY KEY,
    principal STRING NOT NULL,
    role STRING NOT NULL,
    lob STRING,
    state STRING,
    submission_state STRING,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at STRING NOT NULL,
    updated_at STRING NOT NULL
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_NOTIFICATION_RULES (
    id STRING PRIMARY KEY,
    code STRING NOT NULL,
    name STRING NOT NULL,
    trigger_event STRING NOT NULL,
    channel STRING NOT NULL,
    recipients STRING NOT NULL,
    enabled INTEGER NOT NULL DEFAULT 1,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at STRING NOT NULL,
    updated_at STRING NOT NULL
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_NOTIFICATION_EVENTS (
    id STRING PRIMARY KEY,
    trigger_event STRING NOT NULL,
    channel STRING NOT NULL,
    recipients STRING NOT NULL,
    subject STRING NOT NULL,
    body STRING NOT NULL,
    status STRING NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    related_entity_type STRING NOT NULL,
    related_entity_id STRING NOT NULL,
    error_message STRING,
    created_at STRING NOT NULL,
    updated_at STRING NOT NULL,
    sent_at STRING,
    created_by STRING NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_EMAIL_TEMPLATES (
    id STRING PRIMARY KEY,
    name STRING NOT NULL,
    subject STRING NOT NULL,
    logo_url STRING,
    brand_color STRING NOT NULL,
    blocks_json STRING NOT NULL,
    is_default INTEGER NOT NULL DEFAULT 0,
    created_by STRING NOT NULL,
    created_at STRING NOT NULL,
    updated_at STRING NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_REPORT_DEFINITIONS (
    id STRING PRIMARY KEY,
    report_name STRING NOT NULL,
    payor STRING NOT NULL,
    state STRING NOT NULL,
    lob STRING NOT NULL,
    regulatory_body STRING NOT NULL,
    frequency STRING NOT NULL,
    due_day INTEGER,
    sla_profile_id STRING,
    description STRING,
    submission_channel STRING NOT NULL,
    selected_layout_template_id STRING,
    report_formats_json STRING NOT NULL,
    approval_path_json STRING NOT NULL,
    workflow_steps_json STRING NOT NULL DEFAULT '[]',
    workflow_timeline_json STRING NOT NULL,
    email_template_id STRING,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at STRING NOT NULL,
    created_by STRING NOT NULL,
    updated_at STRING NOT NULL,
    updated_by STRING NOT NULL,
    deactivated_at STRING,
    deactivated_by STRING
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_REPORT_LAYOUT_TEMPLATES (
    id STRING PRIMARY KEY,
    report_id STRING NOT NULL,
    template_name STRING NOT NULL,
    version STRING NOT NULL,
    delimiter STRING NOT NULL,
    include_headers INTEGER NOT NULL DEFAULT 1,
    custom_header_row STRING,
    include_footers INTEGER NOT NULL DEFAULT 0,
    footer_content STRING,
    filename_pattern STRING NOT NULL,
    sections_json STRING NOT NULL,
    effective_date STRING,
    expiration_date STRING,
    created_at STRING NOT NULL,
    created_by STRING NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_REPORT_SQL_QUERIES (
    id STRING PRIMARY KEY,
    report_id STRING NOT NULL,
    query_text STRING NOT NULL,
    version STRING NOT NULL,
    change_description STRING,
    created_at STRING NOT NULL,
    created_by STRING NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_REPORT_STORAGE_LINKS (
    id STRING PRIMARY KEY,
    report_id STRING NOT NULL,
    link_type STRING NOT NULL,
    link_url STRING NOT NULL,
    link_name STRING NOT NULL,
    description STRING,
    created_at STRING NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_REPORT_NOTES (
    id STRING PRIMARY KEY,
    report_id STRING NOT NULL,
    content STRING NOT NULL,
    author STRING NOT NULL,
    created_at STRING NOT NULL,
    is_pinned INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_REPORT_COMMENTS (
    id STRING PRIMARY KEY,
    report_id STRING NOT NULL,
    tab_context STRING NOT NULL,
    content STRING NOT NULL,
    author STRING NOT NULL,
    author_role STRING NOT NULL,
    created_at STRING NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_SUBMISSION_INSTANCES (
    id STRING PRIMARY KEY,
    submission_id STRING NOT NULL,
    report_id STRING NOT NULL,
    report_name STRING NOT NULL,
    payor STRING NOT NULL,
    state STRING NOT NULL,
    lob STRING NOT NULL,
    regulatory_body STRING NOT NULL,
    frequency STRING NOT NULL,
    period_start STRING NOT NULL,
    period_end STRING NOT NULL,
    workflow_state STRING NOT NULL,
    internal_data_ready STRING,
    idd STRING,
    due_to_plan STRING,
    due_to_state STRING,
    submitted_date STRING,
    assigned_analyst STRING,
    risk_level STRING NOT NULL,
    days_until_due INTEGER NOT NULL,
    report_format STRING,
    layout_version STRING,
    status STRING NOT NULL,
    created_at STRING NOT NULL,
    created_by STRING NOT NULL,
    updated_at STRING NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_SUBMISSION_TASKS (
    id STRING PRIMARY KEY,
    submission_id STRING NOT NULL,
    task_name STRING NOT NULL,
    status STRING NOT NULL,
    assignee STRING NOT NULL,
    due_date STRING NOT NULL,
    created_at STRING NOT NULL,
    completed_at STRING,
    description STRING,
    step_order INTEGER,
    step_type STRING,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_SUBMISSION_ARTIFACTS (
    id STRING PRIMARY KEY,
    submission_id STRING NOT NULL,
    artifact_name STRING NOT NULL,
    artifact_url STRING NOT NULL,
    artifact_type STRING NOT NULL,
    version STRING NOT NULL,
    uploaded_by STRING NOT NULL,
    uploaded_at STRING NOT NULL,
    file_size STRING,
    status STRING NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_SUBMISSION_APPROVALS (
    id STRING PRIMARY KEY,
    submission_id STRING NOT NULL,
    step_order INTEGER NOT NULL,
    step_name STRING NOT NULL,
    approver_name STRING NOT NULL,
    approver_role STRING NOT NULL,
    status STRING NOT NULL,
    approved_at STRING,
    comments STRING,
    sla_days INTEGER,
    is_required INTEGER NOT NULL DEFAULT 1,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_SUBMISSION_ACTIONS (
    id STRING PRIMARY KEY,
    submission_id STRING NOT NULL,
    action_type STRING NOT NULL,
    reason STRING,
    effective_date STRING,
    comments STRING,
    metadata_json STRING NOT NULL,
    created_at STRING NOT NULL,
    created_by STRING NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_SUBMISSION_COMMENTS (
    id STRING PRIMARY KEY,
    submission_id STRING NOT NULL,
    author STRING NOT NULL,
    author_role STRING NOT NULL,
    content STRING NOT NULL,
    created_at STRING NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_SUBMISSION_ACTIVITY (
    id STRING PRIMARY KEY,
    submission_id STRING NOT NULL,
    action STRING NOT NULL,
    actor STRING NOT NULL,
    timestamp STRING NOT NULL,
    details STRING NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_AUDIT_LOG (
    id STRING PRIMARY KEY,
    entity_type STRING NOT NULL,
    entity_id STRING NOT NULL,
    action STRING NOT NULL,
    actor_id STRING NOT NULL,
    actor_name STRING NOT NULL,
    actor_role STRING NOT NULL,
    reason STRING,
    comments STRING,
    changes_json STRING NOT NULL,
    created_at STRING NOT NULL
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_EXPORT_JOBS (
    id STRING PRIMARY KEY,
    requested_at STRING NOT NULL,
    job_type STRING NOT NULL,
    format STRING NOT NULL,
    status STRING NOT NULL,
    runs INTEGER NOT NULL DEFAULT 0,
    requested_by STRING NOT NULL,
    requested_by_actor_email STRING,
    download_url STRING,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS main.rrlms.RRLMS_EXPORT_ARTIFACTS (
    id STRING PRIMARY KEY,
    export_job_id STRING NOT NULL,
    file_name STRING NOT NULL,
    mime_type STRING NOT NULL,
    content_text STRING NOT NULL,
    created_at STRING NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
);