# Breadcrumbs: backend > app > services > approval runtime service
# Purpose: Expose a stable native approval-runtime service facade while delegating commands and reads to focused modules.
# Public contract: Exports ApprovalRuntimeService used by submission, notification, and review-link API flows.
from __future__ import annotations

from typing import TYPE_CHECKING

from ..repositories.rrlms_repository import RrlmsRepository

if TYPE_CHECKING:
    from .review_link_service import ReviewLinkService


# Section: approval-runtime service facade

class ApprovalRuntimeService:
    def __init__(
        self,
        repository: RrlmsRepository,
        authorization_service,
        notification_service,
        review_links: "ReviewLinkService | None",
    ):
        self.repository = repository
        self.authorization_service = authorization_service
        self.notification_service = notification_service
        self.review_links = review_links

    def ensure_default_policy(self, actor):
        from .approval_runtime_commands import ensure_default_policy

        return ensure_default_policy(self, actor)

    def instantiate_initial_groups(self, submission, report_editor, actor) -> None:
        from .approval_runtime_commands import instantiate_initial_groups

        instantiate_initial_groups(self, submission, report_editor, actor)

    def instantiate_workflow_step(self, submission, step, actor):
        from .approval_runtime_commands import instantiate_workflow_step

        return instantiate_workflow_step(self, submission, step, actor)

    def apply_assignment_action(self, submission_id: str, assignment_id: str, payload: dict, actor):
        from .approval_runtime_commands import apply_assignment_action

        return apply_assignment_action(self, submission_id, assignment_id, payload, actor)

    def list_pending_assignments(self, actor):
        from .approval_runtime_reads import list_pending_assignments

        return list_pending_assignments(self, actor)

    def assignment_history(self, submission_id: str, assignment_id: str, actor):
        from .approval_runtime_reads import assignment_history

        return assignment_history(self, submission_id, assignment_id, actor)

    def remind_assignment(self, submission_id: str, assignment_id: str, actor):
        from .approval_runtime_commands import remind_assignment

        return remind_assignment(self, submission_id, assignment_id, actor)

    def escalate_assignment(self, submission_id: str, assignment_id: str, payload: dict, actor):
        from .approval_runtime_commands import escalate_assignment

        return escalate_assignment(self, submission_id, assignment_id, payload, actor)

    def delegate_assignment(self, submission_id: str, assignment_id: str, payload: dict, actor):
        from .approval_runtime_commands import delegate_assignment

        return delegate_assignment(self, submission_id, assignment_id, payload, actor)

    def reassign_assignment(self, submission_id: str, assignment_id: str, payload: dict, actor):
        from .approval_runtime_commands import reassign_assignment

        return reassign_assignment(self, submission_id, assignment_id, payload, actor)


__all__ = ["ApprovalRuntimeService"]
