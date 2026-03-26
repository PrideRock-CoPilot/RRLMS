# Breadcrumbs: backend > app > repositories > admin audit analytics
# Purpose: Own admin audit, approval-history, and analytics read helpers for the repository layer.
# Public contract: Exports audit and analytics helpers used by the admin repository facade.
from __future__ import annotations

from typing import Any

from ..sql import table_names as tables
from .base import _date_only, utc_now_iso


# Section: audit and analytics reads

def list_audit_log(
    repository,
    filters: dict[str, Any] | None = None,
    *,
    user_token: str | None = None,
) -> dict[str, Any]:
    filters = filters or {}
    rows = repository._fetch_all_sql(
        "audit/select_all_audit_log.sql",
        user_token=user_token,
        table=repository.qualify(tables.AUDIT_LOG),
    )
    return {
        "events": [
            {
                "timestamp": row["created_at"],
                "entity": f"{row['entity_type']}:{row['entity_id']}",
                "action": row["action"],
                "actor": f"{row['actor_name']} ({row['actor_role']})",
                "reason": row.get("reason") or "",
                "comments": row.get("comments") or "",
            }
            for row in rows
            if _matches_audit_filters(row, filters)
        ]
    }


def get_audit_stats(repository, *, user_token: str | None = None) -> dict[str, Any]:
    by_action: dict[str, int] = {}
    by_entity: dict[str, int] = {}
    by_user: dict[str, int] = {}
    for row in repository._fetch_all_sql(
        "audit/select_all_audit_log.sql",
        user_token=user_token,
        table=repository.qualify(tables.AUDIT_LOG),
    ):
        by_action[row["action"]] = by_action.get(row["action"], 0) + 1
        by_entity[row["entity_type"]] = by_entity.get(row["entity_type"], 0) + 1
        by_user[row["actor_name"]] = by_user.get(row["actor_name"], 0) + 1
    return {
        "byAction": [{"action": key, "count": value} for key, value in sorted(by_action.items())],
        "byEntity": [{"entity_type": key, "count": value} for key, value in sorted(by_entity.items())],
        "byUser": [{"name": key, "count": value} for key, value in sorted(by_user.items())],
    }


def list_approval_history(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    submissions = {
        row["id"]: row
        for row in repository._fetch_all_sql(
            "submissions/select_submission_instance_lookup.sql",
            user_token=user_token,
            table=repository.qualify(tables.SUBMISSION_INSTANCES),
        )
    }
    runtime_assignments = repository.list_active_submission_approval_assignments(
        user_token=user_token,
    )
    if runtime_assignments:
        return [
            {
                "id": assignment["id"],
                "submission_id": assignment["submission_id"],
                "report_name": submissions.get(assignment["submission_id"], {}).get("report_name", ""),
                "step_name": assignment["workflow_step_name"],
                "approver_name": assignment["assignee_name"],
                "approver_role": assignment["assignee_role"],
                "approval_status": assignment["status"],
                "comments": assignment.get("resolved_comments") or "",
                "approved_at": assignment.get("resolved_at"),
                "created_at": assignment.get("created_at"),
            }
            for assignment in runtime_assignments
        ]
    approvals = repository._fetch_all_sql(
        "submissions/select_active_submission_approvals_history.sql",
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_APPROVALS),
    )
    return [
        {
            "id": approval["id"],
            "submission_id": approval["submission_id"],
            "report_name": submissions.get(approval["submission_id"], {}).get("report_name", ""),
            "step_name": approval["step_name"],
            "approver_name": approval["approver_name"],
            "approver_role": approval["approver_role"],
            "approval_status": approval["status"],
            "comments": approval.get("comments") or "",
            "approved_at": approval.get("approved_at"),
            "created_at": submissions.get(approval["submission_id"], {}).get("created_at"),
        }
        for approval in approvals
    ]


def get_analytics_summary(repository, *, user_token: str | None = None) -> dict[str, Any]:
    submissions = repository.list_submissions(user_token=user_token)
    completed = [item for item in submissions if item["status"] == "Completed"]
    approval_assignments = repository.list_active_submission_approval_assignments(
        user_token=user_token,
    )
    export_jobs = repository._fetch_all_sql(
        "analytics/select_active_export_jobs.sql",
        user_token=user_token,
        table=repository.qualify(tables.EXPORT_JOBS),
    )
    active_tasks = repository._fetch_all_sql(
        "submissions/select_active_submission_tasks.sql",
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_TASKS),
    )
    return {
        "operational": [
            {"label": "Upcoming Due", "value": len([item for item in submissions if item["risk_level"] == "NORMAL" and item["status"] != "Completed"])},
            {"label": "Overdue", "value": len([item for item in submissions if item["risk_level"] == "OVERDUE"])},
            {"label": "Total Open", "value": len([item for item in submissions if item["status"] != "Completed"])},
        ],
        "compliance": [
            {"label": "On-Time", "value": len([item for item in completed if item["days_until_due"] >= 0])},
            {"label": "Late", "value": len([item for item in completed if item["days_until_due"] < 0])},
            {
                "label": "Rejections",
                "value": len(
                    [
                        item
                        for item in approval_assignments
                        if str(item.get("status") or "").strip().upper() == "DENIED"
                    ]
                ),
            },
            {"label": "Resubmissions", "value": 0},
            {"label": "Sanctions Total", "value": 0},
        ],
        "risk": [
            {"label": "Overdue Submissions", "value": len([item for item in submissions if item["risk_level"] == "OVERDUE"])},
            {"label": "Overdue Tasks", "value": len([item for item in active_tasks if item["status"] not in {"COMPLETED", "CANCELLED"} and item["due_date"] < _date_only(utc_now_iso())])},
            {
                "label": "Failed Decisions",
                "value": len(
                    [
                        item
                        for item in approval_assignments
                        if str(item.get("status") or "").strip().upper() == "DENIED"
                    ]
                ),
            },
            {"label": "Open Sanctions", "value": 0},
        ],
        "exportJobs": [
            {
                "id": job["id"],
                "requestedAt": job["requested_at"],
                "type": job["job_type"],
                "format": job["format"],
                "status": job["status"],
                "runs": job["runs"],
                "requestedBy": job["requested_by"],
                "downloadUrl": job.get("download_url"),
            }
            for job in export_jobs
        ],
    }


def _matches_audit_filters(row: dict[str, Any], filters: dict[str, Any]) -> bool:
    return (
        (not filters.get("entity_type") or filters["entity_type"] in row["entity_type"])
        and (not filters.get("actor_id") or filters["actor_id"] in row["actor_id"])
    )


__all__ = ["get_analytics_summary", "get_audit_stats", "list_approval_history", "list_audit_log"]
