# Breadcrumbs: backend > app > repositories > submissions
# Purpose: Own the submissions persistence facade for the backend data layer.
# Public contract: Exports stable submission repository methods used by backend services.
from __future__ import annotations

from typing import Any

from ..lib.auth import ActorContext
from .submission_activity import add_submission_activity
from .submission_mutations import (
    add_submission_artifact,
    add_submission_comment,
    add_submission_task,
    archive_submission_artifact,
    create_submission_bundle,
    record_submission_action,
    save_submission_approval,
    save_submission_instance,
    save_submission_task_record,
    update_submission_task,
)
from .submission_queries import (
    get_submission_approval,
    get_submission_detail,
    get_submission_instance,
    list_active_submission_actions,
    list_active_submission_approvals,
    list_active_submission_tasks,
    list_submission_approvals,
    list_submission_lookup,
    list_submission_tasks,
    list_submissions,
)


# Section: submission repository facade

class SubmissionRepositoryMixin:
    def list_submissions(
        self,
        filters: dict[str, Any] | None = None,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_submissions(self, filters, user_token=user_token)

    def list_active_submission_tasks(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_active_submission_tasks(self, user_token=user_token)

    def list_active_submission_approvals(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_active_submission_approvals(self, user_token=user_token)

    def list_active_submission_actions(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_active_submission_actions(self, user_token=user_token)

    def list_submission_tasks(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_submission_tasks(self, submission_id, user_token=user_token)

    def list_submission_lookup(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_submission_lookup(self, user_token=user_token)

    def get_submission_instance(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return get_submission_instance(self, submission_id, user_token=user_token)

    def get_submission_detail(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return get_submission_detail(self, submission_id, user_token=user_token)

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
        return create_submission_bundle(
            self,
            submission_record=submission_record,
            task_records=task_records,
            approval_records=approval_records,
            artifact_records=artifact_records,
            comment_records=comment_records,
            activity_records=activity_records,
            actor=actor,
        )

    def save_submission_instance(self, submission_record: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return save_submission_instance(self, submission_record, actor)

    def get_submission_approval(
        self,
        submission_id: str,
        approval_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return get_submission_approval(self, submission_id, approval_id, user_token=user_token)

    def list_submission_approvals(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_submission_approvals(self, submission_id, user_token=user_token)

    def save_submission_approval(self, approval_record: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return save_submission_approval(self, approval_record, actor)

    def add_submission_activity(
        self,
        submission_id: str,
        action: str,
        actor_name: str,
        details: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any]:
        return add_submission_activity(
            self,
            submission_id,
            action,
            actor_name,
            details,
            user_token=user_token,
        )

    def record_submission_action(
        self,
        submission_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any]:
        return record_submission_action(self, submission_id, payload, actor)

    def add_submission_task(
        self,
        submission_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return add_submission_task(self, submission_id, payload, actor)

    def update_submission_task(
        self,
        submission_id: str,
        task_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return update_submission_task(self, submission_id, task_id, payload, actor)

    def add_submission_artifact(
        self,
        submission_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return add_submission_artifact(self, submission_id, payload, actor)

    def archive_submission_artifact(
        self,
        submission_id: str,
        artifact_id: str,
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return archive_submission_artifact(self, submission_id, artifact_id, actor)

    def add_submission_comment(
        self,
        submission_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return add_submission_comment(self, submission_id, payload, actor)

    def save_submission_task_record(
        self,
        task_record: dict[str, Any],
        *,
        user_token: str | None = None,
    ) -> None:
        save_submission_task_record(self, task_record, user_token=user_token)
