# Breadcrumbs: backend > app > services > rrlms service submissions
# Purpose: Hold submission, approval, analytics, Genie, and review-link facade methods outside the main RrlmsService coordinator.
# Public contract: Exports RrlmsServiceSubmissionsMixin mixed into RrlmsService to preserve its public workflow and integration API.
from __future__ import annotations

from typing import Any

from ..lib.auth import ActorContext


# Section: submission and integration facade methods

class RrlmsServiceSubmissionsMixin:
    def list_submissions(self, actor: ActorContext, filters: dict[str, Any] | None = None) -> list[dict[str, Any]]:
        return self.submissions.list_submissions(filters, actor)

    def start_submission(self, report_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.start_submission(report_id, payload, actor)

    def get_submission_detail(self, submission_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.get_submission_detail(submission_id, actor)

    def add_submission_task(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.add_submission_task(submission_id, payload, actor)

    def update_submission_task(self, submission_id: str, task_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.update_submission_task(submission_id, task_id, payload, actor)

    def add_submission_artifact(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.add_submission_artifact(submission_id, payload, actor)

    def archive_submission_artifact(self, submission_id: str, artifact_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.archive_submission_artifact(submission_id, artifact_id, actor)

    def add_submission_comment(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.add_submission_comment(submission_id, payload, actor)

    def add_submission_attestation(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.add_submission_attestation(submission_id, payload, actor)

    def update_submission_attestation(
        self,
        submission_id: str,
        attestation_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return self.submissions.update_submission_attestation(submission_id, attestation_id, payload, actor)

    def add_submission_external_event(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.add_submission_external_event(submission_id, payload, actor)

    def add_submission_evidence(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.add_submission_evidence(submission_id, payload, actor)

    def add_submission_corrective_action(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.add_submission_corrective_action(submission_id, payload, actor)

    def update_submission_corrective_action(
        self,
        submission_id: str,
        corrective_action_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return self.submissions.update_submission_corrective_action(submission_id, corrective_action_id, payload, actor)

    def apply_approval_action(self, submission_id: str, approval_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.approval_runtime.apply_assignment_action(submission_id, approval_id, payload, actor)

    def get_submission_approval_groups(self, submission_id: str, actor: ActorContext) -> list[dict[str, Any]]:
        detail = self.get_submission_detail(submission_id, actor)
        return [] if not detail else detail.get("approval_groups", [])

    def get_approval_assignment_history(
        self,
        submission_id: str,
        assignment_id: str,
        actor: ActorContext,
    ) -> list[dict[str, Any]]:
        return self.approval_runtime.assignment_history(submission_id, assignment_id, actor)

    def remind_approval_assignment(
        self,
        submission_id: str,
        assignment_id: str,
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return self.approval_runtime.remind_assignment(submission_id, assignment_id, actor)

    def escalate_approval_assignment(
        self,
        submission_id: str,
        assignment_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return self.approval_runtime.escalate_assignment(submission_id, assignment_id, payload, actor)

    def delegate_approval_assignment(
        self,
        submission_id: str,
        assignment_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return self.approval_runtime.delegate_assignment(submission_id, assignment_id, payload, actor)

    def apply_submission_action(self, submission_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        return self.submissions.apply_submission_action(submission_id, payload, actor)

    def list_pending_approvals(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.approval_runtime.list_pending_assignments(actor)

    def run_sla_scan(self, actor: ActorContext) -> dict[str, int]:
        return self.submissions.run_sla_scan(actor)

    def run_approval_automation(self, actor: ActorContext) -> dict[str, Any]:
        return self.approval_automation.run_once(actor)

    def list_approval_policies(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.repository.list_approval_policies(user_token=actor.user_token)

    def create_approval_policy(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.repository.save_approval_policy(payload, actor)

    def update_approval_policy(
        self,
        policy_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any]:
        return self.repository.save_approval_policy(payload, actor, policy_id=policy_id)

    def get_genie_shell_state(self, actor: ActorContext) -> dict[str, Any]:
        return self.genie.get_shell_state(actor)

    def list_genie_conversations(self, actor: ActorContext, *, page_size: int = 12) -> dict[str, Any]:
        return self.genie.list_conversations(actor, page_size=page_size)

    def list_genie_messages(self, actor: ActorContext, conversation_id: str) -> dict[str, Any]:
        return self.genie.list_messages(actor, conversation_id)

    def start_genie_conversation(self, actor: ActorContext, content: str) -> dict[str, Any]:
        return self.genie.start_conversation(actor, content)

    def create_genie_message(self, actor: ActorContext, conversation_id: str, content: str) -> dict[str, Any]:
        return self.genie.create_message(actor, conversation_id, content)

    def get_analytics_summary(self, actor: ActorContext) -> dict[str, Any]:
        return self.analytics.get_summary(actor)

    def get_report_analytics(self, actor: ActorContext, filters: dict[str, Any]) -> dict[str, Any]:
        return self.analytics.get_report_data(actor, filters)

    def create_export_job(self, actor: ActorContext, payload: dict[str, Any]) -> dict[str, Any]:
        return self.analytics.create_export(actor, payload)

    def get_export_download(self, export_job_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.analytics.get_export_download(export_job_id, actor)

    def resolve_review_link(self, token: str, actor: ActorContext) -> dict[str, Any]:
        return self.review_links.resolve_token(token, actor)

    def consume_review_link(self, token: str, actor: ActorContext) -> dict[str, Any]:
        return self.review_links.consume_token(token, actor)
