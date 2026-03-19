"""
Table configuration for RRLMS.

Categorizes tables by storage backend (Lakebase vs Lakehouse/Delta)
and provides centralized table metadata.
"""

from dataclasses import dataclass
from typing import Literal

StorageType = Literal["lakebase", "lakehouse"]


@dataclass(frozen=True)
class TableConfig:
    """Configuration for a single table."""
    logical_name: str
    physical_name: str
    storage_type: StorageType
    description: str


# Prefix for all RRLMS tables in shared catalogs
TABLE_PREFIX = "RRLMS_"


# Lakebase tables: transactional, operational, OLTP workloads
# - High referential integrity requirements
# - Point queries and updates
# - Low latency requirements
LAKEBASE_TABLES = [
    TableConfig(
        logical_name="users",
        physical_name=f"{TABLE_PREFIX}USERS",
        storage_type="lakebase",
        description="System users and roles"
    ),
    TableConfig(
        logical_name="config_values",
        physical_name=f"{TABLE_PREFIX}CONFIG_VALUES",
        storage_type="lakebase",
        description="Application configuration settings"
    ),
    TableConfig(
        logical_name="sla_profiles",
        physical_name=f"{TABLE_PREFIX}SLA_PROFILES",
        storage_type="lakebase",
        description="SLA configuration profiles"
    ),
    TableConfig(
        logical_name="holidays",
        physical_name=f"{TABLE_PREFIX}HOLIDAYS",
        storage_type="lakebase",
        description="Holiday calendar for business day calculations"
    ),
    TableConfig(
        logical_name="role_scopes",
        physical_name=f"{TABLE_PREFIX}ROLE_SCOPES",
        storage_type="lakebase",
        description="Role-based access control scopes"
    ),
    TableConfig(
        logical_name="role_assignments",
        physical_name=f"{TABLE_PREFIX}ROLE_ASSIGNMENTS",
        storage_type="lakebase",
        description="User and group role assignments"
    ),
    TableConfig(
        logical_name="access_requests",
        physical_name=f"{TABLE_PREFIX}ACCESS_REQUESTS",
        storage_type="lakebase",
        description="User access requests for approval"
    ),
    TableConfig(
        logical_name="user_agreements",
        physical_name=f"{TABLE_PREFIX}USER_AGREEMENTS",
        storage_type="lakebase",
        description="Terms of service and user agreement documents"
    ),
    TableConfig(
        logical_name="user_agreement_acceptance",
        physical_name=f"{TABLE_PREFIX}USER_AGREEMENT_ACCEPTANCE",
        storage_type="lakebase",
        description="User acceptance records for agreements"
    ),
    TableConfig(
        logical_name="notification_rules",
        physical_name=f"{TABLE_PREFIX}NOTIFICATION_RULES",
        storage_type="lakebase",
        description="Notification routing configuration"
    ),
    TableConfig(
        logical_name="notification_events",
        physical_name=f"{TABLE_PREFIX}NOTIFICATION_EVENTS",
        storage_type="lakebase",
        description="Notification event definitions"
    ),
    TableConfig(
        logical_name="email_templates",
        physical_name=f"{TABLE_PREFIX}EMAIL_TEMPLATES",
        storage_type="lakebase",
        description="Email notification templates"
    ),
    TableConfig(
        logical_name="report_definitions",
        physical_name=f"{TABLE_PREFIX}REPORT_DEFINITIONS",
        storage_type="lakebase",
        description="Report catalog and metadata"
    ),
    TableConfig(
        logical_name="report_layout_templates",
        physical_name=f"{TABLE_PREFIX}REPORT_LAYOUT_TEMPLATES",
        storage_type="lakebase",
        description="Report layout templates"
    ),
    TableConfig(
        logical_name="report_sql_queries",
        physical_name=f"{TABLE_PREFIX}REPORT_SQL_QUERIES",
        storage_type="lakebase",
        description="Report SQL query definitions"
    ),
    TableConfig(
        logical_name="report_storage_links",
        physical_name=f"{TABLE_PREFIX}REPORT_STORAGE_LINKS",
        storage_type="lakebase",
        description="Report file storage references"
    ),
    TableConfig(
        logical_name="submission_instances",
        physical_name=f"{TABLE_PREFIX}SUBMISSION_INSTANCES",
        storage_type="lakebase",
        description="Submission lifecycle instances"
    ),
    TableConfig(
        logical_name="submission_tasks",
        physical_name=f"{TABLE_PREFIX}SUBMISSION_TASKS",
        storage_type="lakebase",
        description="Submission workflow tasks"
    ),
    TableConfig(
        logical_name="submission_artifacts",
        physical_name=f"{TABLE_PREFIX}SUBMISSION_ARTIFACTS",
        storage_type="lakebase",
        description="Submission file artifacts"
    ),
    TableConfig(
        logical_name="submission_approvals",
        physical_name=f"{TABLE_PREFIX}SUBMISSION_APPROVALS",
        storage_type="lakebase",
        description="Approval workflow tracking"
    ),
    TableConfig(
        logical_name="submission_actions",
        physical_name=f"{TABLE_PREFIX}SUBMISSION_ACTIONS",
        storage_type="lakebase",
        description="Submission action history"
    ),
]

# Lakehouse tables: analytical, append-heavy, time-series workloads
# - Audit trails and activity logs
# - High-volume append operations
# - Analytical queries and scans
# - Export and reporting data
LAKEHOUSE_TABLES = [
    TableConfig(
        logical_name="audit_log",
        physical_name=f"{TABLE_PREFIX}AUDIT_LOG",
        storage_type="lakehouse",
        description="Audit trail for all operations"
    ),
    TableConfig(
        logical_name="submission_activity",
        physical_name=f"{TABLE_PREFIX}SUBMISSION_ACTIVITY",
        storage_type="lakehouse",
        description="Submission activity event stream"
    ),
    TableConfig(
        logical_name="submission_comments",
        physical_name=f"{TABLE_PREFIX}SUBMISSION_COMMENTS",
        storage_type="lakehouse",
        description="Submission discussion comments"
    ),
    TableConfig(
        logical_name="report_notes",
        physical_name=f"{TABLE_PREFIX}REPORT_NOTES",
        storage_type="lakehouse",
        description="Report collaboration notes"
    ),
    TableConfig(
        logical_name="report_comments",
        physical_name=f"{TABLE_PREFIX}REPORT_COMMENTS",
        storage_type="lakehouse",
        description="Report discussion comments"
    ),
    TableConfig(
        logical_name="export_jobs",
        physical_name=f"{TABLE_PREFIX}EXPORT_JOBS",
        storage_type="lakehouse",
        description="Data export job tracking"
    ),
    TableConfig(
        logical_name="export_artifacts",
        physical_name=f"{TABLE_PREFIX}EXPORT_ARTIFACTS",
        storage_type="lakehouse",
        description="Export output artifacts"
    ),
]

# All tables combined
ALL_TABLES = LAKEBASE_TABLES + LAKEHOUSE_TABLES

# Lookup dictionaries
TABLES_BY_LOGICAL_NAME = {t.logical_name: t for t in ALL_TABLES}
TABLES_BY_PHYSICAL_NAME = {t.physical_name: t for t in ALL_TABLES}


def get_table_config(name: str) -> TableConfig | None:
    """
    Get table configuration by logical or physical name.
    
    Args:
        name: Either logical name (e.g., 'users') or physical name (e.g., 'RRLMS_USERS')
    
    Returns:
        TableConfig if found, None otherwise
    """
    return TABLES_BY_LOGICAL_NAME.get(name) or TABLES_BY_PHYSICAL_NAME.get(name)


def get_tables_by_storage_type(storage_type: StorageType) -> list[TableConfig]:
    """Get all tables for a specific storage type."""
    return [t for t in ALL_TABLES if t.storage_type == storage_type]
