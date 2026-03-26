# Breadcrumbs: backend > app > repositories > approval runtime
# Purpose: Provide the approval-runtime repository facade for policies, groups, assignments, actions, and review links.
# Public contract: Exports ApprovalRuntimeRepositoryMixin used by the composed repository facade.
from __future__ import annotations

from typing import Any

from ..lib.auth import ActorContext
from .approval_runtime_mutations import (
    add_approval_action,
    create_approval_assignment,
    create_approval_group,
    save_approval_assignment,
    save_approval_group,
    save_approval_policy,
    save_notification_delivery_attempt,
    save_review_link_token,
)
from .approval_runtime_queries import (
    get_approval_assignment,
    get_approval_policy,
    get_review_link_by_id,
    get_review_link_by_token_hash,
    list_approval_policies,
    list_active_submission_approval_assignments,
    list_active_submission_approval_groups,
    list_assignment_approval_actions,
    list_notification_delivery_attempts,
    list_open_approval_assignments,
    list_submission_approval_actions,
    list_submission_approval_assignments,
    list_submission_approval_groups,
)


# Section: approval-runtime repository facade

class ApprovalRuntimeRepositoryMixin:
    def list_approval_policies(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_approval_policies(self, user_token=user_token)

    def get_approval_policy(
        self,
        policy_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return get_approval_policy(self, policy_id, user_token=user_token)

    def save_approval_policy(
        self,
        payload: dict[str, Any],
        actor: ActorContext,
        *,
        policy_id: str | None = None,
    ) -> dict[str, Any]:
        return save_approval_policy(self, payload, actor, policy_id=policy_id)

    def list_submission_approval_groups(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_submission_approval_groups(self, submission_id, user_token=user_token)

    def list_active_submission_approval_groups(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_active_submission_approval_groups(self, user_token=user_token)

    def list_submission_approval_assignments(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_submission_approval_assignments(self, submission_id, user_token=user_token)

    def list_active_submission_approval_assignments(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_active_submission_approval_assignments(self, user_token=user_token)

    def list_open_approval_assignments(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_open_approval_assignments(self, user_token=user_token)

    def get_approval_assignment(
        self,
        assignment_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return get_approval_assignment(self, assignment_id, user_token=user_token)

    def list_submission_approval_actions(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_submission_approval_actions(self, submission_id, user_token=user_token)

    def list_assignment_approval_actions(
        self,
        assignment_id: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_assignment_approval_actions(self, assignment_id, user_token=user_token)

    def save_approval_group(self, record: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return save_approval_group(self, record, actor)

    def create_approval_group(self, record: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return create_approval_group(self, record, actor)

    def save_approval_assignment(self, record: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return save_approval_assignment(self, record, actor)

    def create_approval_assignment(self, record: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return create_approval_assignment(self, record, actor)

    def add_approval_action(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return add_approval_action(self, payload, actor)

    def get_review_link_by_token_hash(
        self,
        token_hash: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return get_review_link_by_token_hash(self, token_hash, user_token=user_token)

    def get_review_link_by_id(
        self,
        token_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return get_review_link_by_id(self, token_id, user_token=user_token)

    def save_review_link_token(self, record: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return save_review_link_token(self, record, actor)

    def list_notification_delivery_attempts(
        self,
        notification_event_id: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_notification_delivery_attempts(self, notification_event_id, user_token=user_token)

    def save_notification_delivery_attempt(
        self,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any]:
        return save_notification_delivery_attempt(self, payload, actor)


__all__ = ["ApprovalRuntimeRepositoryMixin"]
