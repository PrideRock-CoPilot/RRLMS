# Breadcrumbs: backend > app > sql > bootstrap submission approvals
# Purpose: Hold approval-related bootstrap DDL for legacy submission approvals and native approval runtime tables.
# Public contract: Exports build_submission_approval_bootstrap_statements used by submission bootstrap composition.
from __future__ import annotations

from collections.abc import Callable

from . import table_names as tables


# Section: approval-runtime bootstrap DDL

def build_submission_approval_bootstrap_statements(qualify: Callable[[str], str]) -> list[str]:
    return [
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.APPROVAL_POLICY_DEFINITIONS)} (
            id STRING PRIMARY KEY,
            code STRING NOT NULL,
            name STRING NOT NULL,
            description STRING,
            approval_mode STRING NOT NULL,
            any_activation_strategy STRING NOT NULL,
            minimum_approvals INTEGER NOT NULL,
            reminder_delay_days INTEGER NOT NULL,
            reminder_interval_days INTEGER NOT NULL,
            escalation_delay_days INTEGER NOT NULL,
            reminder_delay_unit STRING NOT NULL DEFAULT 'BUSINESS_DAYS',
            reminder_interval_unit STRING NOT NULL DEFAULT 'BUSINESS_DAYS',
            escalation_delay_unit STRING NOT NULL DEFAULT 'BUSINESS_DAYS',
            escalation_targets_json STRING NOT NULL,
            default_delegate_targets_json STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            updated_at STRING NOT NULL,
            updated_by STRING NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.SUBMISSION_APPROVALS)} (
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
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.SUBMISSION_APPROVAL_GROUPS)} (
            id STRING PRIMARY KEY,
            submission_id STRING NOT NULL,
            workflow_step_order INTEGER NOT NULL,
            workflow_step_name STRING NOT NULL,
            group_key STRING NOT NULL,
            group_label STRING NOT NULL,
            approval_policy_id STRING NOT NULL,
            approval_mode STRING NOT NULL,
            any_activation_strategy STRING NOT NULL,
            minimum_approvals INTEGER NOT NULL,
            status STRING NOT NULL,
            due_at STRING,
            activated_at STRING,
            resolved_at STRING,
            resolved_action STRING,
            escalation_targets_json STRING NOT NULL,
            metadata_json STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            updated_at STRING NOT NULL,
            updated_by STRING NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.SUBMISSION_APPROVAL_ASSIGNMENTS)} (
            id STRING PRIMARY KEY,
            group_id STRING NOT NULL,
            submission_id STRING NOT NULL,
            workflow_step_order INTEGER NOT NULL,
            workflow_step_name STRING NOT NULL,
            assignment_order INTEGER NOT NULL,
            assignee_name STRING NOT NULL,
            assignee_email STRING,
            assignee_role STRING NOT NULL,
            assignee_type STRING NOT NULL,
            assignment_target_json STRING NOT NULL,
            is_primary INTEGER NOT NULL DEFAULT 0,
            status STRING NOT NULL,
            due_at STRING,
            activated_at STRING,
            resolved_at STRING,
            resolved_action STRING,
            resolved_comments STRING,
            reminder_count INTEGER NOT NULL DEFAULT 0,
            last_reminded_at STRING,
            escalated_at STRING,
            escalated_to_json STRING NOT NULL,
            delegated_from_assignment_id STRING,
            delegate_targets_json STRING NOT NULL,
            review_template_id STRING,
            review_link_token_id STRING,
            metadata_json STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            updated_at STRING NOT NULL,
            updated_by STRING NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.SUBMISSION_APPROVAL_ACTIONS)} (
            id STRING PRIMARY KEY,
            submission_id STRING NOT NULL,
            group_id STRING NOT NULL,
            assignment_id STRING NOT NULL,
            action_type STRING NOT NULL,
            actor_id STRING NOT NULL,
            actor_name STRING NOT NULL,
            actor_email STRING NOT NULL,
            actor_role STRING NOT NULL,
            comments STRING,
            metadata_json STRING NOT NULL,
            created_at STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.REVIEW_LINK_TOKENS)} (
            id STRING PRIMARY KEY,
            approval_assignment_id STRING NOT NULL,
            token_hash STRING NOT NULL,
            expires_at STRING NOT NULL,
            revoked_at STRING,
            consumed_at STRING,
            last_validated_at STRING,
            validation_failure_count INTEGER NOT NULL DEFAULT 0,
            created_at STRING NOT NULL,
            created_by STRING NOT NULL,
            context_path STRING NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS {qualify(tables.NOTIFICATION_DELIVERY_ATTEMPTS)} (
            id STRING PRIMARY KEY,
            notification_event_id STRING NOT NULL,
            provider STRING NOT NULL,
            channel STRING NOT NULL,
            status STRING NOT NULL,
            attempt_number INTEGER NOT NULL,
            provider_message_id STRING,
            error_message STRING,
            created_at STRING NOT NULL,
            completed_at STRING,
            is_active INTEGER NOT NULL DEFAULT 1
        )
        """,
    ]


__all__ = ["build_submission_approval_bootstrap_statements"]
