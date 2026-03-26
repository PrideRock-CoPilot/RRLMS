# Breadcrumbs: backend > app > sql > bootstrap access
# Purpose: Hold bootstrap DDL for shared access, configuration, notification, and template tables.
# Public contract: Exports the access-domain bootstrap statements used by the bootstrap entrypoint.
from __future__ import annotations

from collections.abc import Callable

from . import table_names as tables


# Section: access-domain bootstrap DDL

def build_access_bootstrap_statements(qualify: Callable[[str], str]) -> list[str]:
    return [
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.USERS)} (
            id STRING PRIMARY KEY,
            name STRING NOT NULL,
            email STRING NOT NULL,
            role STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at STRING NOT NULL,
            updated_at STRING NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.CONFIG_VALUES)} (
            id STRING PRIMARY KEY,
            config_type STRING NOT NULL,
            value_key STRING NOT NULL,
            display_value STRING NOT NULL,
            start_date STRING NOT NULL,
            end_date STRING,
            created_by STRING NOT NULL,
            created_at STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.SLA_PROFILES)} (
            id STRING PRIMARY KEY,
            code STRING NOT NULL,
            name STRING NOT NULL,
            description STRING,
            review_days INTEGER NOT NULL,
            submission_days INTEGER NOT NULL,
            active INTEGER NOT NULL DEFAULT 1,
            created_at STRING NOT NULL,
            updated_at STRING NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.HOLIDAYS)} (
            id STRING PRIMARY KEY,
            calendar_code STRING NOT NULL,
            market_state STRING NOT NULL,
            name STRING NOT NULL,
            holiday_date STRING NOT NULL,
            is_recurring INTEGER NOT NULL DEFAULT 0,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at STRING NOT NULL,
            updated_at STRING NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.ROLE_SCOPES)} (
            id STRING PRIMARY KEY,
            principal STRING NOT NULL,
            role STRING NOT NULL,
            lob STRING,
            state STRING,
            submission_state STRING,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at STRING NOT NULL,
            updated_at STRING NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.ROLE_ASSIGNMENTS)} (
            id STRING PRIMARY KEY,
            assignment_type STRING NOT NULL,
            principal_identifier STRING NOT NULL,
            role_name STRING NOT NULL,
            effective_from STRING NOT NULL,
            effective_until STRING,
            reason STRING,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at STRING NOT NULL,
            updated_at STRING NOT NULL,
            created_by STRING NOT NULL,
            updated_by STRING NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.ACCESS_REQUESTS)} (
            id STRING PRIMARY KEY,
            requester_email STRING NOT NULL,
            requester_name STRING NOT NULL,
            requested_role STRING,
            business_justification STRING NOT NULL,
            manager_email STRING,
            request_status STRING NOT NULL,
            submitted_at STRING NOT NULL,
            reviewed_at STRING,
            reviewed_by STRING,
            reviewer_comments STRING,
            approved_role STRING,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at STRING NOT NULL,
            updated_at STRING NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.USER_AGREEMENTS)} (
            id STRING PRIMARY KEY,
            agreement_type STRING NOT NULL,
            title STRING NOT NULL,
            content STRING NOT NULL,
            version STRING NOT NULL,
            effective_from STRING NOT NULL,
            effective_until STRING,
            requires_acceptance INTEGER NOT NULL DEFAULT 1,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at STRING NOT NULL,
            updated_at STRING NOT NULL,
            created_by STRING NOT NULL,
            updated_by STRING NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.USER_AGREEMENT_ACCEPTANCE)} (
            id STRING PRIMARY KEY,
            user_email STRING NOT NULL,
            agreement_id STRING NOT NULL,
            agreement_version STRING NOT NULL,
            accepted_at STRING NOT NULL,
            ip_address STRING,
            user_agent STRING,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at STRING NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.NOTIFICATION_RULES)} (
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
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.NOTIFICATION_EVENTS)} (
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
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.EMAIL_TEMPLATES)} (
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
        )
        """,
    ]
