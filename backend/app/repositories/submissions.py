from __future__ import annotations

from typing import Any
from uuid import uuid4

from ..lib.auth import ActorContext
from ..sql import table_names as tables
from .base import _date_only, utc_now_iso


class SubmissionRepositoryMixin:
    def list_submissions(
        self,
        filters: dict[str, Any] | None = None,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        filters = filters or {}
        rows = self._fetch_all_sql(
            "submissions/select_active_submission_instances.sql",
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_INSTANCES),
        )

        def matches(row: dict[str, Any]) -> bool:
            mapping = {
                "payor": "payor",
                "state": "state",
                "lob": "lob",
                "status": "status",
                "regulatoryBody": "regulatory_body",
                "workflowState": "workflow_state",
                "reportId": "report_id",
            }
            for filter_key, row_key in mapping.items():
                filter_value = filters.get(filter_key)
                if filter_value and str(row.get(row_key)) != str(filter_value):
                    return False
            return True

        return [row for row in rows if matches(row)]

    def list_active_submission_tasks(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return self._fetch_all_sql(
            "submissions/select_active_submission_tasks.sql",
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_TASKS),
        )

    def list_active_submission_approvals(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return self._fetch_all_sql(
            "submissions/select_active_submission_approvals.sql",
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_APPROVALS),
        )

    def list_active_submission_actions(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        rows = self._fetch_all_sql(
            "submissions/select_active_submission_actions.sql",
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_ACTIONS),
        )
        for row in rows:
            row["metadata_json"] = self._parse_json(row.get("metadata_json"), {})
        return rows

    def list_submission_tasks(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return self._fetch_all_sql(
            "submissions/select_submission_tasks_by_submission.sql",
            [submission_id],
            table=self.qualify(tables.SUBMISSION_TASKS),
            user_token=user_token,
        )

    def list_submission_lookup(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return self._fetch_all_sql(
            "submissions/select_submission_instance_lookup.sql",
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_INSTANCES),
        )

    def get_submission_instance(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return self._fetch_one_sql(
            "submissions/select_submission_instance_by_id.sql",
            [submission_id],
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_INSTANCES),
        )

    def get_submission_detail(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        submission = self._fetch_one_sql(
            "submissions/select_active_submission_instance_by_id.sql",
            [submission_id],
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_INSTANCES),
        )
        if not submission:
            return None
        tasks = self._fetch_all_sql(
            "submissions/select_submission_tasks_by_submission.sql",
            [submission_id],
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_TASKS),
        )
        artifacts = self._fetch_all_sql(
            "submissions/select_submission_artifacts_by_submission.sql",
            [submission_id],
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_ARTIFACTS),
        )
        approvals = self._fetch_all_sql(
            "submissions/select_submission_approvals_by_submission.sql",
            [submission_id],
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_APPROVALS),
        )
        comments = self._fetch_all_sql(
            "submissions/select_submission_comments_by_submission.sql",
            [submission_id],
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_COMMENTS),
        )
        activity = self._fetch_all_sql(
            "submissions/select_submission_activity_by_submission.sql",
            [submission_id],
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_ACTIVITY),
        )
        actions = self._fetch_all_sql(
            "submissions/select_submission_actions_by_submission.sql",
            [submission_id],
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_ACTIONS),
        )
        for action in actions:
            action["metadata_json"] = self._parse_json(action.get("metadata_json"), {})
        return {
            "submission": submission,
            "tasks": tasks,
            "artifacts": artifacts,
            "approval_steps": approvals,
            "comments": comments,
            "activity_log": activity,
            "actions": actions,
        }

    def create_submission_bundle(
        self,
        *,
        submission_record: dict[str, Any],
        task_records: list[dict[str, Any]],
        approval_records: list[dict[str, Any]],
        artifact_records: list[dict[str, Any]],
        comment_records: list[dict[str, Any]],
        activity_records: list[dict[str, Any]],
        actor: ActorContext,
    ) -> dict[str, Any]:
        self._insert(
            tables.SUBMISSION_INSTANCES,
            submission_record,
            user_token=actor.user_token,
        )
        for task in task_records:
            self._insert(tables.SUBMISSION_TASKS, task, user_token=actor.user_token)
        for approval in approval_records:
            self._insert(
                tables.SUBMISSION_APPROVALS,
                approval,
                user_token=actor.user_token,
            )
        for artifact in artifact_records:
            self._insert(
                tables.SUBMISSION_ARTIFACTS,
                artifact,
                user_token=actor.user_token,
            )
        for comment in comment_records:
            self._insert(
                tables.SUBMISSION_COMMENTS,
                comment,
                user_token=actor.user_token,
            )
        for activity in activity_records:
            self._insert(
                tables.SUBMISSION_ACTIVITY,
                activity,
                user_token=actor.user_token,
            )
        self._create_audit_event(
            "submission_instance",
            submission_record["id"],
            "CREATE",
            actor,
            changes=submission_record,
        )
        return self.get_submission_detail(
            submission_record["id"],
            user_token=actor.user_token,
        ) or {"submission": submission_record}

    def save_submission_instance(self, submission_record: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        self._update(
            tables.SUBMISSION_INSTANCES,
            submission_record,
            user_token=actor.user_token,
        )
        return submission_record

    def get_submission_approval(
        self,
        submission_id: str,
        approval_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return self._fetch_one_sql(
            "submissions/select_submission_approval_by_id_and_submission.sql",
            [approval_id, submission_id],
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_APPROVALS),
        )

    def list_submission_approvals(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return self._fetch_all_sql(
            "submissions/select_submission_approvals_by_submission.sql",
            [submission_id],
            user_token=user_token,
            table=self.qualify(tables.SUBMISSION_APPROVALS),
        )

    def save_submission_approval(self, approval_record: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        self._update(
            tables.SUBMISSION_APPROVALS,
            approval_record,
            user_token=actor.user_token,
        )
        return approval_record

    def add_submission_activity(
        self,
        submission_id: str,
        action: str,
        actor_name: str,
        details: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any]:
        record = {
            "id": f"ACT-{uuid4().hex[:8].upper()}",
            "submission_id": submission_id,
            "action": action,
            "actor": actor_name,
            "timestamp": utc_now_iso(),
            "details": details,
            "is_active": 1,
        }
        self._insert(tables.SUBMISSION_ACTIVITY, record, user_token=user_token)
        return record

    def record_submission_action(
        self,
        submission_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any]:
        record = {
            "id": payload.get("id") or f"SACT-{uuid4().hex[:8].upper()}",
            "submission_id": submission_id,
            "action_type": payload.get("action_type") or payload.get("action"),
            "reason": payload.get("reason", ""),
            "effective_date": payload.get("effective_date") or _date_only(utc_now_iso()),
            "comments": payload.get("comments", ""),
            "metadata_json": payload.get("metadata_json") or payload.get("metadata") or {},
            "created_at": utc_now_iso(),
            "created_by": actor.actor_name,
            "is_active": 1,
        }
        self._insert(tables.SUBMISSION_ACTIONS, record, user_token=actor.user_token)
        self._create_audit_event(
            "submission_action",
            record["id"],
            "CREATE",
            actor,
            changes=record,
        )
        return record

    def add_submission_task(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        now = utc_now_iso()
        task_id = payload.get("id") or f"TASK-{uuid4().hex[:8].upper()}"
        self._insert(
            tables.SUBMISSION_TASKS,
            {
                "id": task_id,
                "submission_id": submission_id,
                "task_name": payload.get("task_name", "New Task"),
                "status": payload.get("status", "TODO"),
                "assignee": payload.get("assignee", actor.actor_name),
                "due_date": payload.get("due_date") or _date_only(now),
                "created_at": now,
                "completed_at": None,
                "description": payload.get("description", ""),
                "is_active": 1,
            },
            user_token=actor.user_token,
        )
        self.add_submission_activity(
            submission_id,
            "Task Created",
            actor.actor_name,
            f"Created task: {payload.get('task_name', 'New Task')}",
            user_token=actor.user_token,
        )
        self._create_audit_event("task_instance", task_id, "CREATE", actor, changes=payload)
        return self.get_submission_detail(submission_id, user_token=actor.user_token)

    def update_submission_task(self, submission_id: str, task_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        existing = self._fetch_one_sql(
            "submissions/select_submission_task_by_id_and_submission.sql",
            [task_id, submission_id],
            user_token=actor.user_token,
            table=self.qualify(tables.SUBMISSION_TASKS),
        )
        if not existing:
            return None

        status = payload.get("status", existing["status"])
        existing["status"] = status
        existing["completed_at"] = utc_now_iso() if status == "COMPLETED" else None
        existing["assignee"] = payload.get("assignee", existing["assignee"])
        existing["due_date"] = payload.get("due_date", existing["due_date"])
        existing["description"] = payload.get("description", existing.get("description"))
        self._update(tables.SUBMISSION_TASKS, existing, user_token=actor.user_token)
        self.add_submission_activity(
            submission_id,
            "Task Updated",
            actor.actor_name,
            f"Updated task {existing['task_name']} to {status}",
            user_token=actor.user_token,
        )
        self._create_audit_event("task_instance", task_id, "UPDATE", actor, changes=payload)
        return self.get_submission_detail(submission_id, user_token=actor.user_token)

    def add_submission_artifact(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        artifact_id = payload.get("id") or f"ART-{uuid4().hex[:8].upper()}"
        self._insert(
            tables.SUBMISSION_ARTIFACTS,
            {
                "id": artifact_id,
                "submission_id": submission_id,
                "artifact_name": payload.get("artifact_name", "New Artifact"),
                "artifact_url": payload.get("artifact_url", ""),
                "artifact_type": payload.get("artifact_type", "REPORT_PACKAGE"),
                "version": payload.get("version", "v1.0"),
                "uploaded_by": actor.actor_name,
                "uploaded_at": utc_now_iso(),
                "file_size": payload.get("file_size", ""),
                "status": "Active",
                "is_active": 1,
            },
            user_token=actor.user_token,
        )
        self.add_submission_activity(
            submission_id,
            "Artifact Added",
            actor.actor_name,
            f"Added artifact: {payload.get('artifact_name', 'New Artifact')}",
            user_token=actor.user_token,
        )
        self._create_audit_event("artifact_link", artifact_id, "ADD_LINK", actor, changes=payload)
        return self.get_submission_detail(submission_id, user_token=actor.user_token)

    def archive_submission_artifact(self, submission_id: str, artifact_id: str, actor: ActorContext) -> dict[str, Any] | None:
        existing = self._fetch_one_sql(
            "submissions/select_submission_artifact_by_id_and_submission.sql",
            [artifact_id, submission_id],
            user_token=actor.user_token,
            table=self.qualify(tables.SUBMISSION_ARTIFACTS),
        )
        if not existing:
            return None
        existing["status"] = "Archived"
        existing["is_active"] = 0
        self._update(tables.SUBMISSION_ARTIFACTS, existing, user_token=actor.user_token)
        self.add_submission_activity(
            submission_id,
            "Artifact Archived",
            actor.actor_name,
            f"Archived artifact: {existing['artifact_name']}",
            user_token=actor.user_token,
        )
        self._create_audit_event("artifact_link", artifact_id, "ARCHIVE", actor)
        return self.get_submission_detail(submission_id, user_token=actor.user_token)

    def add_submission_comment(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        comment_id = payload.get("id") or f"SCMT-{uuid4().hex[:8].upper()}"
        self._insert(
            tables.SUBMISSION_COMMENTS,
            {
                "id": comment_id,
                "submission_id": submission_id,
                "author": actor.actor_name,
                "author_role": actor.actor_role,
                "content": payload.get("content", ""),
                "created_at": utc_now_iso(),
                "is_active": 1,
            },
            user_token=actor.user_token,
        )
        self.add_submission_activity(
            submission_id,
            "Comment Added",
            actor.actor_name,
            "Added submission comment",
            user_token=actor.user_token,
        )
        self._create_audit_event("submission_comment", comment_id, "CREATE", actor, changes=payload)
        return self.get_submission_detail(submission_id, user_token=actor.user_token)
