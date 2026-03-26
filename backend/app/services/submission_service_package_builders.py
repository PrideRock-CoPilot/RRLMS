"""
Breadcrumbs: backend > app > services > submission service package builders
Purpose: Assemble enriched submission packages and detail payloads from repository reads and runtime helpers.
Public contract: Exports submission package builders used by submission-service read flows.
"""
from __future__ import annotations

from typing import Any

from .submission_enrichment import (
    build_alert_counts_by_submission,
    enrich_submission_parts,
)
from .submission_service_package_context import (
    group_rows_by_submission,
)


# Section: package assembly

def build_submission_packages(
    service,
    submissions: list[dict[str, Any]],
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    if not submissions:
        return []
    submission_ids = {submission["id"] for submission in submissions}
    tasks_by_submission = group_rows_by_submission(
        service.repository.list_active_submission_tasks(user_token=user_token),
        submission_ids,
    )
    approval_groups_by_submission = group_rows_by_submission(
        service.repository.list_active_submission_approval_groups(user_token=user_token),
        submission_ids,
    )
    approval_assignments_by_submission = group_rows_by_submission(
        service.repository.list_active_submission_approval_assignments(user_token=user_token),
        submission_ids,
    )
    actions_by_submission = group_rows_by_submission(
        service.repository.list_active_submission_actions(user_token=user_token),
        submission_ids,
    )
    alert_counts = build_alert_counts_by_submission(
        submission_ids=submission_ids,
        tasks_by_submission=tasks_by_submission,
        approval_assignments_by_submission=approval_assignments_by_submission,
        notification_events=service.repository.list_notification_events(user_token=user_token),
    )
    packages: list[dict[str, Any]] = []
    for submission in submissions:
        packages.append(
            _build_submission_package(
                service,
                submission=submission,
                tasks=tasks_by_submission.get(submission["id"], []),
                approval_groups=approval_groups_by_submission.get(submission["id"], []),
                approval_assignments=approval_assignments_by_submission.get(submission["id"], []),
                actions=actions_by_submission.get(submission["id"], []),
                alert_count=alert_counts.get(submission["id"], 0),
                user_token=user_token,
            )
        )
    return packages


# Section: detail assembly

def enrich_submission_detail(
    service,
    detail: dict[str, Any],
    *,
    user_token: str | None = None,
) -> dict[str, Any]:
    submission = detail.get("submission")
    if not submission:
        return detail
    alert_counts = build_alert_counts_by_submission(
        submission_ids={submission["id"]},
        tasks_by_submission={submission["id"]: detail.get("tasks", [])},
        approval_assignments_by_submission={submission["id"]: detail.get("approval_assignments", [])},
        notification_events=service.repository.list_notification_events(user_token=user_token),
    )
    return _build_submission_package(
        service,
        submission=submission,
        tasks=detail.get("tasks", []),
        approval_groups=detail.get("approval_groups", []),
        approval_assignments=detail.get("approval_assignments", []),
        actions=detail.get("actions", []),
        alert_count=alert_counts.get(submission["id"], 0),
        detail=detail,
        user_token=user_token,
    )


def _build_submission_package(
    service,
    *,
    submission: dict[str, Any],
    tasks: list[dict[str, Any]],
    approval_groups: list[dict[str, Any]],
    approval_assignments: list[dict[str, Any]],
    actions: list[dict[str, Any]],
    alert_count: int,
    user_token: str | None = None,
    detail: dict[str, Any] | None = None,
) -> dict[str, Any]:
    del service
    del user_token
    enriched_submission, enriched_tasks, enriched_groups, enriched_assignments = enrich_submission_parts(
        submission=submission,
        tasks=tasks,
        approval_groups=approval_groups,
        approval_assignments=approval_assignments,
        actions=actions,
        alert_count=alert_count,
    )
    package = {
        "submission": enriched_submission,
        "tasks": enriched_tasks,
        "approval_groups": enriched_groups,
        "approval_assignments": enriched_assignments,
        "actions": actions,
    }
    return {**detail, **package} if detail else package


__all__ = [
    "build_submission_packages",
    "enrich_submission_detail",
]
