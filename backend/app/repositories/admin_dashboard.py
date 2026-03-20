# Breadcrumbs: backend > app > repositories > admin dashboard
# Purpose: Own dashboard aggregation helpers for the admin repository layer.
# Public contract: Exports admin dashboard helpers used by the admin repository facade.
from __future__ import annotations

from ..sql import table_names as tables


def get_dashboard(repository, actor) -> dict[str, object]:
    submissions = repository.list_submissions(user_token=actor.user_token)
    tasks = repository._fetch_all_sql(
        "submissions/select_active_submission_tasks.sql",
        user_token=actor.user_token,
        table=repository.qualify(tables.SUBMISSION_TASKS),
    )
    approvals = repository._fetch_all_sql(
        "submissions/select_active_submission_approvals.sql",
        user_token=actor.user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVALS),
    )
    submission_lookup = {item["id"]: item for item in submissions}
    return {
        "auth": {
            "actor_name": actor.actor_name,
            "actor_role": actor.actor_role,
            "actor_email": actor.actor_email,
            "auth_mode": actor.auth_mode,
        },
        "metrics": {
            "upcoming_due": len([item for item in submissions if item["risk_level"] == "NORMAL" and item["status"] != "Completed"]),
            "overdue_submissions": len([item for item in submissions if item["risk_level"] == "OVERDUE"]),
            "open_submissions": len([item for item in submissions if item["status"] != "Completed"]),
            "late_submissions": len([item for item in submissions if item["submitted_date"] and item["days_until_due"] < 0]),
            "failed_reviews": len([item for item in approvals if item["status"] == "Rejected"]),
            "open_sanctions": 0,
        },
        "workload_by_state": [{"state": key, "count": value} for key, value in sorted(_count_by_state(submissions).items())],
        "task_backlog_by_state": [{"state": key, "open_tasks": value} for key, value in sorted(_count_task_backlog(tasks, submission_lookup).items())],
    }


def _count_by_state(submissions: list[dict[str, object]]) -> dict[str, int]:
    counts: dict[str, int] = {}
    for item in submissions:
        counts[str(item["state"])] = counts.get(str(item["state"]), 0) + 1
    return counts


def _count_task_backlog(tasks: list[dict[str, object]], submission_lookup: dict[str, dict[str, object]]) -> dict[str, int]:
    counts: dict[str, int] = {}
    for task in tasks:
        if task["status"] in {"COMPLETED", "CANCELLED"}:
            continue
        state = submission_lookup.get(str(task["submission_id"]), {}).get("state")
        if state:
            counts[str(state)] = counts.get(str(state), 0) + 1
    return counts


__all__ = ["get_dashboard"]
