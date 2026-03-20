# Breadcrumbs: backend > app > services > approval runtime service
# Purpose: Instantiate native approval runtime state, apply assignment actions, and expose assignment-focused read helpers.
# Public contract: Exports ApprovalRuntimeService used by submission, notification, and review-link API flows.
from __future__ import annotations

from typing import Any
from uuid import uuid4

from fastapi import HTTPException

from ..domain.constants import (
    APPROVAL_ACTION_ASSIGNMENT_ACTIVATED,
    APPROVAL_ACTION_ASSIGNMENT_CREATED,
    APPROVAL_ACTION_DELEGATE,
    APPROVAL_ACTION_ESCALATE,
    APPROVAL_ACTION_NOTE_ISSUE,
    APPROVAL_ACTION_REASSIGN,
    APPROVAL_ACTION_REMIND,
    APPROVAL_ASSIGNMENT_ACTIVE,
    APPROVAL_ASSIGNMENT_DELEGATED,
    APPROVAL_ASSIGNMENT_ESCALATED,
    APPROVAL_ASSIGNMENT_ISSUE_NOTED,
    APPROVAL_ASSIGNMENT_PENDING,
    APPROVAL_ASSIGNMENT_REASSIGNED,
    APPROVAL_GROUP_APPROVED,
    APPROVAL_GROUP_DENIED,
    APPROVAL_GROUP_REWORK_REQUESTED,
    NOTIFICATION_TRIGGER_APPROVAL_ESCALATED,
    NOTIFICATION_TRIGGER_APPROVAL_NEEDED,
    NOTIFICATION_TRIGGER_APPROVAL_RECORDED,
    NOTIFICATION_TRIGGER_APPROVAL_REMINDER,
    WORKFLOW_CLOSED,
    WORKFLOW_READY_TO_SUBMIT,
)
from ..lib.auth import ActorContext
from ..repositories.base import utc_now_iso
from ..repositories.rrlms_repository import RrlmsRepository
from .approval_runtime_models import build_assignment_records, build_effective_policy, build_group_record
from .approval_runtime_resolution import assignment_status_for_action, resolve_group_outcome
from .review_link_service import ReviewLinkService
from .submission_workflow import progress_workflow, workflow_state_for_step


# Section: approval-runtime orchestration

class ApprovalRuntimeService:
    def __init__(
        self,
        repository: RrlmsRepository,
        authorization_service,
        notification_service,
        review_links: ReviewLinkService,
    ):
        self.repository = repository
        self.authorization_service = authorization_service
        self.notification_service = notification_service
        self.review_links = review_links

    def ensure_default_policy(self, actor: ActorContext) -> dict[str, Any]:
        policies = self.repository.list_approval_policies(user_token=actor.user_token)
        if policies:
            return policies[0]
        return self.repository.save_approval_policy(
            {
                "id": "POLICY-DEFAULT",
                "code": "POLICY_DEFAULT",
                "name": "Default Sequential Approval",
                "description": "Default sequential review policy used when a workflow step does not specify a custom policy.",
                "approval_mode": "SEQUENTIAL",
                "any_activation_strategy": "ALL_AT_ONCE",
                "minimum_approvals": 1,
                "reminder_delay_days": 2,
                "reminder_interval_days": 2,
                "escalation_delay_days": 5,
                "escalation_targets_json": [],
                "default_delegate_targets_json": [],
            },
            actor,
            policy_id="POLICY-DEFAULT",
        )

    def instantiate_initial_groups(
        self,
        submission: dict[str, Any],
        report_editor: dict[str, Any],
        actor: ActorContext,
    ) -> None:
        for step in report_editor.get("workflow_steps", []):
            if step.get("step_type") == "APPROVAL" and not step.get("depends_on_step"):
                self.instantiate_workflow_step(submission, step, actor)

    def instantiate_workflow_step(
        self,
        submission: dict[str, Any],
        step: dict[str, Any],
        actor: ActorContext,
    ) -> list[dict[str, Any]]:
        existing = self.repository.list_submission_approval_groups(submission["id"], user_token=actor.user_token)
        if any(group["workflow_step_order"] == int(step.get("step_order") or 0) for group in existing):
            return []
        policy = (
            self.repository.get_approval_policy(
                step.get("approval_policy_id"),
                user_token=actor.user_token,
            )
            if step.get("approval_policy_id")
            else None
        )
        effective_policy = build_effective_policy(step, policy or self.ensure_default_policy(actor))
        group_record = build_group_record(
            submission=submission,
            step=step,
            effective_policy=effective_policy,
            actor_name=actor.actor_name,
        )
        group = self.repository.save_approval_group(group_record, actor)
        assignments = [
            self.repository.save_approval_assignment(record, actor)
            for record in build_assignment_records(
                group=group,
                submission=submission,
                step=step,
                effective_policy=effective_policy,
                actor_name=actor.actor_name,
            )
        ]
        for assignment in assignments:
            self.repository.add_approval_action(
                {
                    "submission_id": submission["id"],
                    "group_id": group["id"],
                    "assignment_id": assignment["id"],
                    "action_type": APPROVAL_ACTION_ASSIGNMENT_CREATED,
                    "metadata_json": {"status": assignment["status"]},
                },
                actor,
            )
        active_assignments = [
            assignment
            for assignment in assignments
            if assignment["status"] == APPROVAL_ASSIGNMENT_ACTIVE
        ]
        self._activate_assignments(submission, group, active_assignments, actor)
        return assignments

    def apply_assignment_action(
        self,
        submission_id: str,
        assignment_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any]:
        submission = self.repository.get_submission_instance(submission_id, user_token=actor.user_token)
        assignment = self.repository.get_approval_assignment(assignment_id, user_token=actor.user_token)
        if not submission or not assignment or assignment["submission_id"] != submission_id:
            return None
        assignments = self.repository.list_submission_approval_assignments(submission_id, user_token=actor.user_token)
        self.authorization_service.ensure_submission_visible(actor, submission, approval_steps=_legacy_steps(assignments))
        self.authorization_service.ensure_submission_approval_access(actor, submission, _legacy_step(assignment))
        if assignment["status"] not in {APPROVAL_ASSIGNMENT_ACTIVE, APPROVAL_ASSIGNMENT_ESCALATED}:
            raise HTTPException(status_code=409, detail="Only active approval assignments can be actioned")
        action_type = str(payload.get("action") or "").strip().upper()
        if action_type == APPROVAL_ACTION_REMIND:
            return self.remind_assignment(submission_id, assignment_id, actor)
        if action_type == APPROVAL_ACTION_ESCALATE:
            return self.escalate_assignment(submission_id, assignment_id, payload, actor)
        if action_type == APPROVAL_ACTION_DELEGATE:
            return self.delegate_assignment(submission_id, assignment_id, payload, actor)
        if action_type == APPROVAL_ACTION_REASSIGN:
            return self.reassign_assignment(submission_id, assignment_id, payload, actor)
        if action_type == APPROVAL_ACTION_NOTE_ISSUE:
            self.repository.add_approval_action(
                {
                    "submission_id": submission_id,
                    "group_id": assignment["group_id"],
                    "assignment_id": assignment_id,
                    "action_type": action_type,
                    "comments": payload.get("comments") or "",
                    "metadata_json": payload.get("metadata") or {},
                },
                actor,
            )
            return self._submission_detail(submission_id, actor)
        assignment["status"] = assignment_status_for_action(action_type)
        assignment["resolved_at"] = utc_now_iso()
        assignment["resolved_action"] = action_type
        assignment["resolved_comments"] = payload.get("comments") or ""
        self.repository.save_approval_assignment(assignment, actor)
        self.repository.add_approval_action(
            {
                "submission_id": submission_id,
                "group_id": assignment["group_id"],
                "assignment_id": assignment_id,
                "action_type": action_type,
                "comments": payload.get("comments") or "",
                "metadata_json": payload.get("metadata") or {},
            },
            actor,
        )
        self.notification_service.queue_events(
            trigger_event=NOTIFICATION_TRIGGER_APPROVAL_RECORDED,
            entity_type="approval_assignment",
            entity_id=assignment_id,
            actor=actor,
            context=self._notification_context(
                submission,
                assignment,
                action_type=action_type,
            ),
        )
        return self._apply_group_resolution(submission, assignment["group_id"], actor)

    def list_pending_assignments(self, actor: ActorContext) -> list[dict[str, Any]]:
        assignments = self.repository.list_open_approval_assignments(user_token=actor.user_token)
        lookup = {row["id"]: row for row in self.repository.list_submission_lookup(user_token=actor.user_token)}
        groups_by_submission = {
            row["id"]: self.repository.list_submission_approval_groups(row["id"], user_token=actor.user_token)
            for row in lookup.values()
        }
        items: list[dict[str, Any]] = []
        for assignment in assignments:
            submission = lookup.get(assignment["submission_id"])
            if not submission or assignment["status"] not in {APPROVAL_ASSIGNMENT_ACTIVE, APPROVAL_ASSIGNMENT_ESCALATED}:
                continue
            if not self.authorization_service.can_access_submission_approval(actor, submission, _legacy_step(assignment)):
                continue
            group = next(
                (
                    item
                    for item in groups_by_submission.get(assignment["submission_id"], [])
                    if item["id"] == assignment["group_id"]
                ),
                None,
            )
            items.append({**_pending_item(submission, assignment, group)})
        return sorted(items, key=lambda item: item.get("due_at") or item["submission_due_to_state"])

    def assignment_history(self, submission_id: str, assignment_id: str, actor: ActorContext) -> list[dict[str, Any]]:
        submission = self.repository.get_submission_instance(submission_id, user_token=actor.user_token)
        assignment = self.repository.get_approval_assignment(assignment_id, user_token=actor.user_token)
        if not submission or not assignment or assignment["submission_id"] != submission_id:
            raise HTTPException(status_code=404, detail="Approval assignment not found")
        self.authorization_service.ensure_submission_visible(actor, submission, approval_steps=[_legacy_step(assignment)])
        return self.repository.list_assignment_approval_actions(assignment_id, user_token=actor.user_token)

    def remind_assignment(self, submission_id: str, assignment_id: str, actor: ActorContext) -> dict[str, Any]:
        assignment = self.repository.get_approval_assignment(assignment_id, user_token=actor.user_token)
        submission = self.repository.get_submission_instance(submission_id, user_token=actor.user_token)
        if not assignment or not submission:
            return None
        assignment["reminder_count"] = int(assignment.get("reminder_count") or 0) + 1
        assignment["last_reminded_at"] = utc_now_iso()
        self.repository.save_approval_assignment(assignment, actor)
        self.repository.add_approval_action(
            {
                "submission_id": submission_id,
                "group_id": assignment["group_id"],
                "assignment_id": assignment_id,
                "action_type": APPROVAL_ACTION_REMIND,
                "metadata_json": {"reminder_count": assignment["reminder_count"]},
            },
            actor,
        )
        self.notification_service.queue_events(
            trigger_event=NOTIFICATION_TRIGGER_APPROVAL_REMINDER,
            entity_type="approval_assignment",
            entity_id=assignment_id,
            actor=actor,
            context=self._notification_context(submission, assignment),
        )
        return self._submission_detail(submission_id, actor)

    def escalate_assignment(self, submission_id: str, assignment_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        assignment = self.repository.get_approval_assignment(assignment_id, user_token=actor.user_token)
        group = next((item for item in self.repository.list_submission_approval_groups(submission_id, user_token=actor.user_token) if item["id"] == assignment["group_id"]), None) if assignment else None
        if not assignment or not group:
            return None
        targets = payload.get("targets") or group.get("escalation_targets_json") or []
        if not targets:
            raise HTTPException(status_code=409, detail="No escalation targets are configured for this approval assignment")
        assignment["status"] = APPROVAL_ASSIGNMENT_ESCALATED
        assignment["escalated_at"] = utc_now_iso()
        assignment["escalated_to_json"] = targets
        self.repository.save_approval_assignment(assignment, actor)
        self._create_follow_on_assignments(
            submission_id,
            group,
            assignment,
            targets,
            actor,
            source_label="escalation",
        )
        submission = self.repository.get_submission_instance(submission_id, user_token=actor.user_token) or {}
        self.notification_service.queue_events(
            trigger_event=NOTIFICATION_TRIGGER_APPROVAL_ESCALATED,
            entity_type="approval_assignment",
            entity_id=assignment_id,
            actor=actor,
            context=self._notification_context(submission, assignment),
        )
        return self._submission_detail(submission_id, actor)

    def delegate_assignment(self, submission_id: str, assignment_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        assignment = self.repository.get_approval_assignment(assignment_id, user_token=actor.user_token)
        group = next((item for item in self.repository.list_submission_approval_groups(submission_id, user_token=actor.user_token) if item["id"] == assignment["group_id"]), None) if assignment else None
        targets = payload.get("targets") or assignment.get("delegate_targets_json") or []
        if not assignment or not group or not targets:
            raise HTTPException(status_code=409, detail="No delegate targets were provided for this approval assignment")
        assignment["status"] = APPROVAL_ASSIGNMENT_DELEGATED
        assignment["resolved_at"] = utc_now_iso()
        assignment["resolved_action"] = APPROVAL_ACTION_DELEGATE
        self.repository.save_approval_assignment(assignment, actor)
        self._create_follow_on_assignments(
            submission_id,
            group,
            assignment,
            targets,
            actor,
            source_label="delegate",
        )
        return self._submission_detail(submission_id, actor)

    def reassign_assignment(self, submission_id: str, assignment_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        assignment = self.repository.get_approval_assignment(assignment_id, user_token=actor.user_token)
        group = next((item for item in self.repository.list_submission_approval_groups(submission_id, user_token=actor.user_token) if item["id"] == assignment["group_id"]), None) if assignment else None
        targets = (payload.get("metadata") or {}).get("targets") or payload.get("targets") or []
        if not assignment or not group or not targets:
            raise HTTPException(status_code=409, detail="No reassignment targets were provided for this approval assignment")
        assignment["status"] = APPROVAL_ASSIGNMENT_REASSIGNED
        assignment["resolved_at"] = utc_now_iso()
        assignment["resolved_action"] = APPROVAL_ACTION_REASSIGN
        assignment["resolved_comments"] = payload.get("comments") or ""
        self.repository.save_approval_assignment(assignment, actor)
        self.repository.add_approval_action(
            {
                "submission_id": submission_id,
                "group_id": assignment["group_id"],
                "assignment_id": assignment_id,
                "action_type": APPROVAL_ACTION_REASSIGN,
                "comments": payload.get("comments") or "",
                "metadata_json": {"targets": targets},
            },
            actor,
        )
        self._create_follow_on_assignments(
            submission_id,
            group,
            assignment,
            targets,
            actor,
            source_label="reassign",
        )
        return self._submission_detail(submission_id, actor)

    def _apply_group_resolution(self, submission: dict[str, Any], group_id: str, actor: ActorContext) -> dict[str, Any]:
        group = next((item for item in self.repository.list_submission_approval_groups(submission["id"], user_token=actor.user_token) if item["id"] == group_id), None)
        assignments = [item for item in self.repository.list_submission_approval_assignments(submission["id"], user_token=actor.user_token) if item["group_id"] == group_id]
        if not group:
            return self._submission_detail(submission["id"], actor)
        outcome = resolve_group_outcome(group=group, assignments=assignments)
        group["status"] = outcome["group_status"]
        if outcome["group_status"] in {APPROVAL_GROUP_APPROVED, APPROVAL_GROUP_DENIED, APPROVAL_GROUP_REWORK_REQUESTED}:
            group["resolved_at"] = utc_now_iso()
        self.repository.save_approval_group(group, actor)
        if outcome["cancel_pending"]:
            for item in assignments:
                if item["status"] == APPROVAL_ASSIGNMENT_PENDING:
                    item["status"] = "CANCELLED"
                    self.repository.save_approval_assignment(item, actor)
        if outcome["activate_indexes"]:
            self._activate_assignments(
                submission,
                group,
                [assignments[index] for index in outcome["activate_indexes"]],
                actor,
            )
        if group["status"] == APPROVAL_GROUP_APPROVED and group.get("workflow_step_order"):
            progress_workflow(service=self, submission_id=submission["id"], completed_step_order=group["workflow_step_order"], actor=actor)
        self._sync_submission_after_group_resolution(submission, actor)
        return self._submission_detail(submission["id"], actor)

    def _activate_assignments(self, submission: dict[str, Any], group: dict[str, Any], assignments: list[dict[str, Any]], actor: ActorContext) -> None:
        for assignment in assignments:
            assignment["status"] = APPROVAL_ASSIGNMENT_ACTIVE
            assignment["activated_at"] = assignment.get("activated_at") or utc_now_iso()
            self.repository.save_approval_assignment(assignment, actor)
            self.repository.add_approval_action(
                {
                    "submission_id": submission["id"],
                    "group_id": group["id"],
                    "assignment_id": assignment["id"],
                    "action_type": APPROVAL_ACTION_ASSIGNMENT_ACTIVATED,
                    "metadata_json": {},
                },
                actor,
            )
            self.notification_service.queue_events(
                trigger_event=NOTIFICATION_TRIGGER_APPROVAL_NEEDED,
                entity_type="approval_assignment",
                entity_id=assignment["id"],
                actor=actor,
                context=self._notification_context(submission, assignment),
            )

    def _create_follow_on_assignments(
        self,
        submission_id: str,
        group: dict[str, Any],
        source_assignment: dict[str, Any],
        targets: list[dict[str, Any]],
        actor: ActorContext,
        *,
        source_label: str,
    ) -> None:
        submission = self.repository.get_submission_instance(submission_id, user_token=actor.user_token) or {"id": submission_id}
        existing_assignments = [
            item
            for item in self.repository.list_submission_approval_assignments(submission_id, user_token=actor.user_token)
            if item["group_id"] == group["id"]
        ]
        next_order = max([int(item.get("assignment_order") or 0) for item in existing_assignments], default=0)
        for offset, target in enumerate(targets, start=1):
            record = {
                "id": f"apasg-{uuid4().hex[:10]}",
                "group_id": group["id"],
                "submission_id": submission_id,
                "workflow_step_order": group["workflow_step_order"],
                "workflow_step_name": group["workflow_step_name"],
                "assignment_order": next_order + offset,
                "assignee_name": target.get("name") or "",
                "assignee_email": target.get("email"),
                "assignee_role": target.get("role") or "",
                "assignee_type": target.get("type") or "USER",
                "assignment_target_json": target,
                "is_primary": 0,
                "status": APPROVAL_ASSIGNMENT_ACTIVE,
                "due_at": source_assignment.get("due_at"),
                "delegated_from_assignment_id": source_assignment["id"],
                "delegate_targets_json": [],
                "escalated_to_json": [],
                "metadata_json": {
                    "send_email": True,
                    "created_from": source_label,
                },
                "review_template_id": source_assignment.get("review_template_id"),
                "review_link_token_id": None,
                "is_active": 1,
            }
            next_assignment = self.repository.save_approval_assignment(record, actor)
            self._activate_assignments(submission, group, [next_assignment], actor)

    def _sync_submission_after_group_resolution(self, submission: dict[str, Any], actor: ActorContext) -> None:
        groups = self.repository.list_submission_approval_groups(submission["id"], user_token=actor.user_token)
        if any(group["status"] == APPROVAL_GROUP_DENIED for group in groups):
            submission["workflow_state"] = WORKFLOW_CLOSED
            submission["status"] = "Closed"
        elif groups and all(group["status"] == APPROVAL_GROUP_APPROVED for group in groups):
            submission["workflow_state"] = WORKFLOW_READY_TO_SUBMIT
            submission["status"] = "Ready to Submit"
        else:
            active_group = next((group for group in groups if group["status"] not in {APPROVAL_GROUP_APPROVED, APPROVAL_GROUP_DENIED}), None)
            if active_group:
                submission["workflow_state"] = workflow_state_for_step(int(active_group.get("workflow_step_order") or 1))
        submission["updated_at"] = utc_now_iso()
        self.repository.save_submission_instance(submission, actor)

    def _submission_detail(self, submission_id: str, actor: ActorContext) -> dict[str, Any]:
        from .submission_service_reads import get_submission_detail

        return get_submission_detail(self, submission_id, actor)

    @staticmethod
    def _notification_context(submission: dict[str, Any], assignment: dict[str, Any], *, action_type: str | None = None) -> dict[str, Any]:
        return {
            "report_name": submission.get("report_name"),
            "submission_id": submission.get("submission_id"),
            "approval_step": assignment.get("workflow_step_name"),
            "assignee_name": assignment.get("assignee_name"),
            "due_at": assignment.get("due_at"),
            "action_type": action_type,
        }


def _legacy_step(assignment: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": assignment["id"],
        "submission_id": assignment["submission_id"],
        "step_order": assignment.get("workflow_step_order"),
        "step_name": assignment.get("workflow_step_name"),
        "approver_name": assignment.get("assignee_name"),
        "approver_email": assignment.get("assignee_email"),
        "approver_role": assignment.get("assignee_role"),
        "status": "Pending" if assignment.get("status") in {APPROVAL_ASSIGNMENT_ACTIVE, APPROVAL_ASSIGNMENT_PENDING} else assignment.get("status"),
        "is_current_step": assignment.get("status") == APPROVAL_ASSIGNMENT_ACTIVE,
    }


def _legacy_steps(assignments: list[dict[str, Any]]) -> list[dict[str, Any]]:
    return [_legacy_step(item) for item in assignments]


def _pending_item(submission: dict[str, Any], assignment: dict[str, Any], group: dict[str, Any] | None) -> dict[str, Any]:
    review_link_status = "ACTIVE" if assignment.get("review_link_token_id") else "MISSING"
    return {
        "id": assignment["id"],
        "submission_record_id": submission["id"],
        "submission_id": submission["submission_id"],
        "report_id": submission["report_id"],
        "report_name": submission["report_name"],
        "payor": submission["payor"],
        "state": submission["state"],
        "lob": submission["lob"],
        "workflow_state": submission["workflow_state"],
        "workflow_step_name": assignment["workflow_step_name"],
        "assignment_order": assignment["assignment_order"],
        "assignee_name": assignment["assignee_name"],
        "assignee_role": assignment["assignee_role"],
        "assignment_status": assignment["status"],
        "group_mode": group.get("approval_mode") if group else "",
        "group_status": group.get("status") if group else "",
        "due_at": assignment.get("due_at"),
        "reminder_count": assignment.get("reminder_count") or 0,
        "is_escalated": bool(assignment.get("escalated_at")),
        "is_delegated": bool(assignment.get("delegated_from_assignment_id")),
        "review_link_status": review_link_status,
        "submission_due_to_state": submission["due_to_state"],
        "submission_sla_status": submission.get("submission_sla_status", "NORMAL"),
        "task_sla_status": submission.get("task_sla_status", "NORMAL"),
        "next_due_at": submission.get("next_due_at"),
        "alert_count": submission.get("alert_count", 0),
    }


__all__ = ["ApprovalRuntimeService"]
