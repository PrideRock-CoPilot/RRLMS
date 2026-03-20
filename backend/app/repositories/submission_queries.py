# Breadcrumbs: backend > app > repositories > submission queries
# Purpose: Own submission read helpers for the repository layer.
# Public contract: Exports submission query helpers used by the submissions repository facade.
from __future__ import annotations

from typing import Any

from ..sql import table_names as tables


# Section: submission read helpers

def list_submissions(repository, filters: dict[str, Any] | None = None, *, user_token: str | None = None) -> list[dict[str, Any]]:
    filters = filters or {}
    report_id = str(filters.get("reportId") or "").strip()
    if report_id:
        rows = repository._fetch_all_sql(
            "submissions/select_active_submission_instances_by_report.sql",
            [report_id],
            user_token=user_token,
            table=repository.qualify(tables.SUBMISSION_INSTANCES),
        )
    else:
        rows = repository._fetch_all_sql(
            "submissions/select_active_submission_instances.sql",
            user_token=user_token,
            table=repository.qualify(tables.SUBMISSION_INSTANCES),
        )
    return [row for row in rows if _submission_matches_filters(row, filters)]


def list_active_submission_tasks(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    return repository._fetch_all_sql(
        "submissions/select_active_submission_tasks.sql",
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_TASKS),
    )


def list_active_submission_approvals(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    assignments = repository.list_open_approval_assignments(user_token=user_token)
    if assignments:
        return [_runtime_approval_step(item) for item in assignments]
    return repository._fetch_all_sql(
        "submissions/select_active_submission_approvals.sql",
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVALS),
    )


def list_active_submission_actions(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "submissions/select_active_submission_actions.sql",
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_ACTIONS),
    )
    return _with_parsed_action_metadata(repository, rows)


def list_submission_tasks(repository, submission_id: str, *, user_token: str | None = None) -> list[dict[str, Any]]:
    return repository._fetch_all_sql(
        "submissions/select_submission_tasks_by_submission.sql",
        [submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_TASKS),
    )


def list_submission_lookup(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    return repository._fetch_all_sql(
        "submissions/select_submission_instance_lookup.sql",
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_INSTANCES),
    )


def get_submission_instance(repository, submission_id: str, *, user_token: str | None = None) -> dict[str, Any] | None:
    return repository._fetch_one_sql(
        "submissions/select_submission_instance_by_id.sql",
        [submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_INSTANCES),
    )


def get_submission_detail(repository, submission_id: str, *, user_token: str | None = None) -> dict[str, Any] | None:
    submission = repository._fetch_one_sql(
        "submissions/select_active_submission_instance_by_id.sql",
        [submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_INSTANCES),
    )
    if not submission:
        return None
    approval_groups = repository.list_submission_approval_groups(
        submission_id,
        user_token=user_token,
    )
    approval_assignments = repository.list_submission_approval_assignments(
        submission_id,
        user_token=user_token,
    )
    approval_actions = repository.list_submission_approval_actions(
        submission_id,
        user_token=user_token,
    )
    approval_steps = (
        [_runtime_approval_step(item) for item in approval_assignments]
        if approval_assignments
        else repository._fetch_all_sql(
            "submissions/select_submission_approvals_by_submission.sql",
            [submission_id],
            user_token=user_token,
            table=repository.qualify(tables.SUBMISSION_APPROVALS),
        )
    )
    return {
        "submission": submission,
        "tasks": repository._fetch_all_sql(
            "submissions/select_submission_tasks_by_submission.sql",
            [submission_id],
            user_token=user_token,
            table=repository.qualify(tables.SUBMISSION_TASKS),
        ),
        "artifacts": repository._fetch_all_sql(
            "submissions/select_submission_artifacts_by_submission.sql",
            [submission_id],
            user_token=user_token,
            table=repository.qualify(tables.SUBMISSION_ARTIFACTS),
        ),
        "approval_steps": approval_steps,
        "approval_groups": approval_groups,
        "approval_assignments": approval_assignments,
        "approval_actions": approval_actions,
        "comments": repository._fetch_all_sql(
            "submissions/select_submission_comments_by_submission.sql",
            [submission_id],
            user_token=user_token,
            table=repository.qualify(tables.SUBMISSION_COMMENTS),
        ),
        "activity_log": repository._fetch_all_sql(
            "submissions/select_submission_activity_by_submission.sql",
            [submission_id],
            user_token=user_token,
            table=repository.qualify(tables.SUBMISSION_ACTIVITY),
        ),
        "actions": _with_parsed_action_metadata(
            repository,
            repository._fetch_all_sql(
                "submissions/select_submission_actions_by_submission.sql",
                [submission_id],
                user_token=user_token,
                table=repository.qualify(tables.SUBMISSION_ACTIONS),
            ),
        ),
    }


def get_submission_approval(
    repository,
    submission_id: str,
    approval_id: str,
    *,
    user_token: str | None = None,
) -> dict[str, Any] | None:
    runtime_assignment = repository.get_approval_assignment(
        approval_id,
        user_token=user_token,
    )
    if runtime_assignment and runtime_assignment["submission_id"] == submission_id:
        return _runtime_approval_step(runtime_assignment)
    return repository._fetch_one_sql(
        "submissions/select_submission_approval_by_id_and_submission.sql",
        [approval_id, submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVALS),
    )


def list_submission_approvals(repository, submission_id: str, *, user_token: str | None = None) -> list[dict[str, Any]]:
    runtime_assignments = repository.list_submission_approval_assignments(
        submission_id,
        user_token=user_token,
    )
    if runtime_assignments:
        return [_runtime_approval_step(item) for item in runtime_assignments]
    return repository._fetch_all_sql(
        "submissions/select_submission_approvals_by_submission.sql",
        [submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVALS),
    )


def _submission_matches_filters(row: dict[str, Any], filters: dict[str, Any]) -> bool:
    key_map = {
        "payor": "payor",
        "state": "state",
        "lob": "lob",
        "status": "status",
        "regulatoryBody": "regulatory_body",
        "workflowState": "workflow_state",
        "reportId": "report_id",
    }
    for filter_key, row_key in key_map.items():
        filter_value = filters.get(filter_key)
        if filter_value and str(row.get(row_key)) != str(filter_value):
            return False
    return True


def _with_parsed_action_metadata(repository, rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    for row in rows:
        row["metadata_json"] = repository._parse_json(row.get("metadata_json"), {})
    return rows


def _runtime_approval_step(assignment: dict[str, Any]) -> dict[str, Any]:
    status = str(assignment.get("status") or "")
    if status in {"ACTIVE", "PENDING", "ESCALATED"}:
        approval_status = "Pending"
    elif status == "APPROVED":
        approval_status = "Approved"
    else:
        approval_status = "Rejected"
    return {
        "id": assignment["id"],
        "submission_id": assignment["submission_id"],
        "step_order": int(assignment.get("workflow_step_order") or 0),
        "step_name": assignment.get("workflow_step_name") or "Approval",
        "approver_name": assignment.get("assignee_name") or "",
        "approver_email": assignment.get("assignee_email") or "",
        "approver_role": assignment.get("assignee_role") or "",
        "status": approval_status,
        "approved_at": assignment.get("resolved_at"),
        "comments": assignment.get("resolved_comments") or "",
        "due_date": assignment.get("due_at"),
        "sla_days": None,
        "is_required": 1,
        "is_current_step": status in {"ACTIVE", "ESCALATED"},
    }


__all__ = [
    "get_submission_approval",
    "get_submission_detail",
    "get_submission_instance",
    "list_active_submission_actions",
    "list_active_submission_approvals",
    "list_active_submission_tasks",
    "list_submission_approvals",
    "list_submission_lookup",
    "list_submission_tasks",
    "list_submissions",
]
