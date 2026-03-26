# Breadcrumbs: backend > app > repositories > approval runtime queries
# Purpose: Assemble approval-runtime repository reads from SQL queries and shared row mappers.
# Public contract: Exports approval-runtime query helpers used by repository and service entrypoints.
from __future__ import annotations

from typing import Any

from ..sql import table_names as tables
from .approval_runtime_row_mappers import (
    action_row,
    assignment_row,
    group_row,
    policy_row,
)


# Section: approval-policy reads

def list_approval_policies(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "approval_runtime/select_active_approval_policies.sql",
        user_token=user_token,
        table=repository.qualify(tables.APPROVAL_POLICY_DEFINITIONS),
    )
    return [policy_row(repository, row) for row in rows]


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
    return policy_row(repository, row)


# Section: approval-group and assignment reads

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
    return [group_row(repository, row) for row in rows]


def list_active_submission_approval_groups(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "approval_runtime/select_active_submission_approval_groups.sql",
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVAL_GROUPS),
    )
    return [group_row(repository, row) for row in rows]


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
    return [assignment_row(repository, row) for row in rows]


def list_active_submission_approval_assignments(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "approval_runtime/select_active_submission_approval_assignments.sql",
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVAL_ASSIGNMENTS),
    )
    return [assignment_row(repository, row) for row in rows]


def list_open_approval_assignments(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "approval_runtime/select_open_approval_assignments.sql",
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVAL_ASSIGNMENTS),
    )
    return [assignment_row(repository, row) for row in rows]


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
    return assignment_row(repository, row)


# Section: action and review-link reads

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
    return [action_row(repository, row) for row in rows]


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
    return [action_row(repository, row) for row in rows]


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


__all__ = [
    "get_approval_assignment",
    "get_approval_policy",
    "get_review_link_by_id",
    "get_review_link_by_token_hash",
    "list_approval_policies",
    "list_active_submission_approval_assignments",
    "list_active_submission_approval_groups",
    "list_assignment_approval_actions",
    "list_notification_delivery_attempts",
    "list_open_approval_assignments",
    "list_submission_approval_actions",
    "list_submission_approval_assignments",
    "list_submission_approval_groups",
]
