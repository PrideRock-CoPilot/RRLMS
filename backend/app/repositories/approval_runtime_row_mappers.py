# Breadcrumbs: backend > app > repositories > approval runtime row mappers
# Purpose: Normalize approval-runtime repository rows into typed Python dictionaries for services.
# Public contract: Exports row-mapping helpers used by approval-runtime query functions.
from __future__ import annotations

from typing import Any


# Section: approval runtime row mappers

def policy_row(repository, row: dict[str, Any]) -> dict[str, Any]:
    return {
        **dict(row),
        "minimum_approvals": int(row.get("minimum_approvals") or 0),
        "reminder_delay_days": int(row.get("reminder_delay_days") or 0),
        "reminder_interval_days": int(row.get("reminder_interval_days") or 0),
        "escalation_delay_days": int(row.get("escalation_delay_days") or 0),
        "reminder_delay_unit": str(row.get("reminder_delay_unit") or "BUSINESS_DAYS"),
        "reminder_interval_unit": str(row.get("reminder_interval_unit") or "BUSINESS_DAYS"),
        "escalation_delay_unit": str(row.get("escalation_delay_unit") or "BUSINESS_DAYS"),
        "escalation_targets_json": repository._parse_json(row.get("escalation_targets_json"), []),
        "default_delegate_targets_json": repository._parse_json(row.get("default_delegate_targets_json"), []),
        "is_active": bool(row.get("is_active", 0)),
    }


def group_row(repository, row: dict[str, Any]) -> dict[str, Any]:
    return {
        **dict(row),
        "workflow_step_order": int(row.get("workflow_step_order") or 0),
        "minimum_approvals": int(row.get("minimum_approvals") or 0),
        "escalation_targets_json": repository._parse_json(row.get("escalation_targets_json"), []),
        "metadata_json": repository._parse_json(row.get("metadata_json"), {}),
        "is_active": bool(row.get("is_active", 0)),
    }


def assignment_row(repository, row: dict[str, Any]) -> dict[str, Any]:
    return {
        **dict(row),
        "workflow_step_order": int(row.get("workflow_step_order") or 0),
        "assignment_order": int(row.get("assignment_order") or 0),
        "is_primary": bool(row.get("is_primary", 0)),
        "reminder_count": int(row.get("reminder_count") or 0),
        "assignment_target_json": repository._parse_json(row.get("assignment_target_json"), {}),
        "escalated_to_json": repository._parse_json(row.get("escalated_to_json"), []),
        "delegate_targets_json": repository._parse_json(row.get("delegate_targets_json"), []),
        "metadata_json": repository._parse_json(row.get("metadata_json"), {}),
        "is_active": bool(row.get("is_active", 0)),
    }


def action_row(repository, row: dict[str, Any]) -> dict[str, Any]:
    return {
        **dict(row),
        "metadata_json": repository._parse_json(row.get("metadata_json"), {}),
        "is_active": bool(row.get("is_active", 0)),
    }


__all__ = ["action_row", "assignment_row", "group_row", "policy_row"]
