# Breadcrumbs: backend > app > repositories > approval runtime queries
# Purpose: Own approval-runtime read helpers for policies, groups, assignments, actions, and review links.
# Public contract: Exports approval-runtime query helpers used by repository and service entrypoints.
from __future__ import annotations

from typing import Any

from ..sql import table_names as tables


# Section: approval-runtime reads

def list_approval_policies(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "approval_runtime/select_active_approval_policies.sql",
        user_token=user_token,
        table=repository.qualify(tables.APPROVAL_POLICY_DEFINITIONS),
    )
    return [_policy_row(repository, row) for row in rows]


def get_approval_policy(
    repository,
    policy_id: str,
    *,
    user_token: str | None = None,
) -> dict[str, Any] | None:
    row = repository._fetch_one_sql(
        "approval_runtime/select_approval_policy_by_id.sql",
        [policy_id],
        user_token=user_token,
        table=repository.qualify(tables.APPROVAL_POLICY_DEFINITIONS),
    )
    if not row or int(row.get("is_active", 1)) != 1:
        return None
    return _policy_row(repository, row)


def list_submission_approval_groups(
    repository,
    submission_id: str,
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "approval_runtime/select_submission_approval_groups.sql",
        [submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVAL_GROUPS),
    )
    return [_group_row(repository, row) for row in rows]


def list_submission_approval_assignments(
    repository,
    submission_id: str,
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "approval_runtime/select_submission_approval_assignments.sql",
        [submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVAL_ASSIGNMENTS),
    )
    return [_assignment_row(repository, row) for row in rows]


def list_open_approval_assignments(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "approval_runtime/select_open_approval_assignments.sql",
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVAL_ASSIGNMENTS),
    )
    return [_assignment_row(repository, row) for row in rows]


def get_approval_assignment(
    repository,
    assignment_id: str,
    *,
    user_token: str | None = None,
) -> dict[str, Any] | None:
    row = repository._fetch_one_sql(
        "approval_runtime/select_approval_assignment_by_id.sql",
        [assignment_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVAL_ASSIGNMENTS),
    )
    if not row or int(row.get("is_active", 1)) != 1:
        return None
    return _assignment_row(repository, row)


def list_submission_approval_actions(
    repository,
    submission_id: str,
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "approval_runtime/select_submission_approval_actions.sql",
        [submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVAL_ACTIONS),
    )
    return [_action_row(repository, row) for row in rows]


def list_assignment_approval_actions(
    repository,
    assignment_id: str,
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "approval_runtime/select_assignment_approval_actions.sql",
        [assignment_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVAL_ACTIONS),
    )
    return [_action_row(repository, row) for row in rows]


def get_review_link_by_token_hash(
    repository,
    token_hash: str,
    *,
    user_token: str | None = None,
) -> dict[str, Any] | None:
    row = repository._fetch_one_sql(
        "approval_runtime/select_review_link_by_token_hash.sql",
        [token_hash],
        user_token=user_token,
        table=repository.qualify(tables.REVIEW_LINK_TOKENS),
    )
    if not row or int(row.get("is_active", 1)) != 1:
        return None
    return dict(row)


def get_review_link_by_id(
    repository,
    token_id: str,
    *,
    user_token: str | None = None,
) -> dict[str, Any] | None:
    row = repository._fetch_one_sql(
        "approval_runtime/select_review_link_by_id.sql",
        [token_id],
        user_token=user_token,
        table=repository.qualify(tables.REVIEW_LINK_TOKENS),
    )
    if not row or int(row.get("is_active", 1)) != 1:
        return None
    return dict(row)


def list_notification_delivery_attempts(
    repository,
    notification_event_id: str,
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    return repository._fetch_all_sql(
        "approval_runtime/select_delivery_attempts_by_event.sql",
        [notification_event_id],
        user_token=user_token,
        table=repository.qualify(tables.NOTIFICATION_DELIVERY_ATTEMPTS),
    )


def _policy_row(repository, row: dict[str, Any]) -> dict[str, Any]:
    return {
        **dict(row),
        "minimum_approvals": int(row.get("minimum_approvals") or 0),
        "reminder_delay_days": int(row.get("reminder_delay_days") or 0),
        "reminder_interval_days": int(row.get("reminder_interval_days") or 0),
        "escalation_delay_days": int(row.get("escalation_delay_days") or 0),
        "escalation_targets_json": repository._parse_json(row.get("escalation_targets_json"), []),
        "default_delegate_targets_json": repository._parse_json(row.get("default_delegate_targets_json"), []),
        "is_active": bool(row.get("is_active", 0)),
    }


def _group_row(repository, row: dict[str, Any]) -> dict[str, Any]:
    return {
        **dict(row),
        "workflow_step_order": int(row.get("workflow_step_order") or 0),
        "minimum_approvals": int(row.get("minimum_approvals") or 0),
        "escalation_targets_json": repository._parse_json(row.get("escalation_targets_json"), []),
        "metadata_json": repository._parse_json(row.get("metadata_json"), {}),
        "is_active": bool(row.get("is_active", 0)),
    }


def _assignment_row(repository, row: dict[str, Any]) -> dict[str, Any]:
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


def _action_row(repository, row: dict[str, Any]) -> dict[str, Any]:
    return {
        **dict(row),
        "metadata_json": repository._parse_json(row.get("metadata_json"), {}),
        "is_active": bool(row.get("is_active", 0)),
    }


__all__ = [
    "get_approval_assignment",
    "get_approval_policy",
    "get_review_link_by_id",
    "get_review_link_by_token_hash",
    "list_approval_policies",
    "list_assignment_approval_actions",
    "list_notification_delivery_attempts",
    "list_open_approval_assignments",
    "list_submission_approval_actions",
    "list_submission_approval_assignments",
    "list_submission_approval_groups",
]
