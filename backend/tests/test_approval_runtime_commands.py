"""
Breadcrumbs: backend > tests > approval runtime commands
Purpose: Verify the split approval-runtime command helpers keep native assignment actions, reminders, and delegation flows stable.
Public contract: Covers focused command helpers used by the approval runtime service facade after the service modularization.
"""
from __future__ import annotations

from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import Mock, patch


# Section: approval runtime command tests

from backend.app.domain.constants import (
    APPROVAL_ACTION_APPROVE,
    APPROVAL_ACTION_DELEGATE,
    APPROVAL_ACTION_DENY,
    APPROVAL_ACTION_MODE_DIRECT,
    APPROVAL_ACTION_MODE_OVERRIDE,
    APPROVAL_ACTION_REASSIGN,
    APPROVAL_ACTION_REMIND,
    APPROVAL_ACTION_REQUEST_CLARIFICATION,
    APPROVAL_ACTION_RETURN_FOR_REWORK,
    APPROVAL_ASSIGNMENT_ACTIVE,
    APPROVAL_ASSIGNMENT_APPROVED,
    APPROVAL_ASSIGNMENT_CLARIFICATION_REQUESTED,
    APPROVAL_ASSIGNMENT_DELEGATED,
    APPROVAL_ASSIGNMENT_DENIED,
    APPROVAL_ASSIGNMENT_ESCALATED,
    APPROVAL_ASSIGNMENT_REASSIGNED,
    APPROVAL_ASSIGNMENT_REWORK_REQUESTED,
    NOTIFICATION_TRIGGER_APPROVAL_ESCALATED,
    NOTIFICATION_TRIGGER_APPROVAL_RECORDED,
    NOTIFICATION_TRIGGER_APPROVAL_REMINDER,
)
from backend.app.lib.auth import ActorContext
from backend.app.services.approval_runtime_commands import (
    apply_assignment_action,
    delegate_assignment,
    escalate_assignment,
    reassign_assignment,
    remind_assignment,
)


def _actor() -> ActorContext:
    return ActorContext(
        actor_id="manager@example.com",
        actor_name="Manager User",
        actor_email="manager@example.com",
        actor_role="MANAGER",
        user_token="token-123",
        auth_mode="user",
        access_granted=True,
    )


def _submission() -> dict[str, object]:
    return {
        "id": "sub-001",
        "submission_id": "SUB-001",
        "report_name": "Quarterly Filing",
        "workflow_state": "BUSINESS_OWNER_REVIEW",
        "state": "MN",
        "lob": "Commercial",
    }


def _assignment(*, status: str = APPROVAL_ASSIGNMENT_ACTIVE) -> dict[str, object]:
    return {
        "id": "asg-001",
        "submission_id": "sub-001",
        "group_id": "grp-001",
        "workflow_step_name": "Manager Approval",
        "workflow_step_order": 2,
        "assignment_order": 1,
        "assignee_name": "Manager User",
        "assignee_email": "manager@example.com",
        "assignee_role": "MANAGER",
        "status": status,
        "due_at": "2026-03-25",
        "reminder_count": 0,
        "delegate_targets_json": [],
        "review_template_id": "tmpl-001",
        "review_link_token_id": "rlt-001",
    }


def _group() -> dict[str, object]:
    return {
        "id": "grp-001",
        "submission_id": "sub-001",
        "workflow_step_order": 2,
        "workflow_step_name": "Manager Approval",
        "approval_mode": "SEQUENTIAL",
        "escalation_targets_json": [{"name": "Backup Manager", "role": "MANAGER"}],
    }


def _service(
    *,
    assignment: dict[str, object] | None = None,
    assignments: list[dict[str, object]] | None = None,
    group: dict[str, object] | None = None,
):
    current_assignment = assignment or _assignment()
    repository = Mock()
    repository.get_submission_instance.return_value = _submission()
    repository.get_approval_assignment.return_value = current_assignment
    repository.list_submission_approval_assignments.return_value = assignments or [current_assignment]
    repository.list_submission_approval_groups.return_value = [group or _group()]
    repository.save_approval_assignment.side_effect = lambda record, actor: dict(record)
    repository.add_approval_action.return_value = {"id": "act-001"}

    notification_service = Mock()
    notification_service.queue_events.return_value = [{"id": "evt-001"}]
    authorization_service = Mock()
    authorization_service.submission_approval_action_mode.return_value = (
        APPROVAL_ACTION_MODE_DIRECT
    )
    authorization_service.approval_override_roles.return_value = ("ADMIN",)

    return SimpleNamespace(
        repository=repository,
        notification_service=notification_service,
        authorization_service=authorization_service,
    )


class ApprovalRuntimeCommandTests(TestCase):
    def test_apply_assignment_action_sets_native_resolution_statuses(self) -> None:
        status_pairs = [
            (APPROVAL_ACTION_APPROVE, APPROVAL_ASSIGNMENT_APPROVED),
            (APPROVAL_ACTION_DENY, APPROVAL_ASSIGNMENT_DENIED),
            (
                APPROVAL_ACTION_REQUEST_CLARIFICATION,
                APPROVAL_ASSIGNMENT_CLARIFICATION_REQUESTED,
            ),
            (
                APPROVAL_ACTION_RETURN_FOR_REWORK,
                APPROVAL_ASSIGNMENT_REWORK_REQUESTED,
            ),
        ]

        for action_type, expected_status in status_pairs:
            with self.subTest(action_type=action_type):
                service = _service()
                with patch(
                    "backend.app.services.approval_runtime_commands.apply_group_resolution",
                    return_value={"submission": {"id": "sub-001"}},
                ) as apply_group_resolution_mock:
                    result = apply_assignment_action(
                        service,
                        "sub-001",
                        "asg-001",
                        {"action": action_type, "comments": f"{action_type} comments"},
                        _actor(),
                    )

                saved_assignment = service.repository.save_approval_assignment.call_args.args[0]
                recorded_action = service.repository.add_approval_action.call_args.args[0]

                self.assertEqual(result, {"submission": {"id": "sub-001"}})
                self.assertEqual(saved_assignment["status"], expected_status)
                self.assertEqual(saved_assignment["resolved_action"], action_type)
                self.assertEqual(recorded_action["action_type"], action_type)
                self.assertEqual(
                    service.notification_service.queue_events.call_args.kwargs["trigger_event"],
                    NOTIFICATION_TRIGGER_APPROVAL_RECORDED,
                )
                self.assertEqual(
                    service.notification_service.queue_events.call_args.kwargs["entity_type"],
                    "approval_assignment",
                )
                service.authorization_service.ensure_submission_visible.assert_called_once()
                service.authorization_service.ensure_submission_approval_access.assert_called_once()
                apply_group_resolution_mock.assert_called_once()

    def test_remind_assignment_updates_native_reminder_metadata(self) -> None:
        service = _service()
        with patch(
            "backend.app.services.approval_runtime_commands.submission_detail",
            return_value={"submission": {"id": "sub-001"}},
        ):
            result = remind_assignment(service, "sub-001", "asg-001", _actor())

        saved_assignment = service.repository.save_approval_assignment.call_args.args[0]
        recorded_action = service.repository.add_approval_action.call_args.args[0]

        self.assertEqual(result, {"submission": {"id": "sub-001"}})
        self.assertEqual(saved_assignment["reminder_count"], 1)
        self.assertEqual(recorded_action["action_type"], APPROVAL_ACTION_REMIND)
        self.assertEqual(
            service.notification_service.queue_events.call_args.kwargs["trigger_event"],
            NOTIFICATION_TRIGGER_APPROVAL_REMINDER,
        )
        self.assertEqual(
            service.notification_service.queue_events.call_args.kwargs["entity_type"],
            "approval_assignment",
        )

    def test_escalate_assignment_marks_source_and_creates_follow_on_assignment(self) -> None:
        service = _service()
        targets = [{"name": "Backup Manager", "role": "MANAGER", "email": "backup@example.com"}]
        with patch(
            "backend.app.services.approval_runtime_commands.create_follow_on_assignments",
        ) as create_follow_on_assignments_mock, patch(
            "backend.app.services.approval_runtime_commands.submission_detail",
            return_value={"submission": {"id": "sub-001"}},
        ):
            result = escalate_assignment(
                service,
                "sub-001",
                "asg-001",
                {"targets": targets},
                _actor(),
            )

        saved_assignment = service.repository.save_approval_assignment.call_args.args[0]

        self.assertEqual(result, {"submission": {"id": "sub-001"}})
        self.assertEqual(saved_assignment["status"], APPROVAL_ASSIGNMENT_ESCALATED)
        self.assertEqual(saved_assignment["escalated_to_json"], targets)
        self.assertEqual(
            service.notification_service.queue_events.call_args.kwargs["trigger_event"],
            NOTIFICATION_TRIGGER_APPROVAL_ESCALATED,
        )
        create_follow_on_assignments_mock.assert_called_once()

    def test_delegate_assignment_marks_source_assignment_delegated(self) -> None:
        service = _service()
        targets = [{"name": "Delegate Reviewer", "role": "MANAGER", "email": "delegate@example.com"}]
        with patch(
            "backend.app.services.approval_runtime_commands.create_follow_on_assignments",
        ) as create_follow_on_assignments_mock, patch(
            "backend.app.services.approval_runtime_commands.submission_detail",
            return_value={"submission": {"id": "sub-001"}},
        ):
            result = delegate_assignment(
                service,
                "sub-001",
                "asg-001",
                {"targets": targets},
                _actor(),
            )

        saved_assignment = service.repository.save_approval_assignment.call_args.args[0]

        self.assertEqual(result, {"submission": {"id": "sub-001"}})
        self.assertEqual(saved_assignment["status"], APPROVAL_ASSIGNMENT_DELEGATED)
        self.assertEqual(saved_assignment["resolved_action"], APPROVAL_ACTION_DELEGATE)
        create_follow_on_assignments_mock.assert_called_once()

    def test_reassign_assignment_marks_source_assignment_reassigned(self) -> None:
        service = _service()
        targets = [{"name": "Replacement Reviewer", "role": "MANAGER", "email": "replacement@example.com"}]
        with patch(
            "backend.app.services.approval_runtime_commands.create_follow_on_assignments",
        ) as create_follow_on_assignments_mock, patch(
            "backend.app.services.approval_runtime_commands.submission_detail",
            return_value={"submission": {"id": "sub-001"}},
        ):
            result = reassign_assignment(
                service,
                "sub-001",
                "asg-001",
                {"targets": targets, "comments": "Reassign to backup reviewer"},
                _actor(),
            )

        saved_assignment = service.repository.save_approval_assignment.call_args.args[0]
        recorded_action = service.repository.add_approval_action.call_args.args[0]

        self.assertEqual(result, {"submission": {"id": "sub-001"}})
        self.assertEqual(saved_assignment["status"], APPROVAL_ASSIGNMENT_REASSIGNED)
        self.assertEqual(saved_assignment["resolved_action"], APPROVAL_ACTION_REASSIGN)
        self.assertEqual(recorded_action["metadata_json"], {"targets": targets})
        create_follow_on_assignments_mock.assert_called_once()

    def test_apply_assignment_action_allows_override_for_inactive_assignment(self) -> None:
        service = _service(assignment=_assignment(status="APPROVED"))
        service.authorization_service.submission_approval_action_mode.return_value = (
            APPROVAL_ACTION_MODE_OVERRIDE
        )

        with patch(
            "backend.app.services.approval_runtime_commands.apply_group_resolution",
            return_value={"submission": {"id": "sub-001"}},
        ):
            result = apply_assignment_action(
                service,
                "sub-001",
                "asg-001",
                {
                    "action": APPROVAL_ACTION_APPROVE,
                    "comments": "Admin override",
                    "override_reason": "Manual recovery for skipped review",
                },
                _actor(),
            )

        saved_assignment = service.repository.save_approval_assignment.call_args.args[0]
        recorded_action = service.repository.add_approval_action.call_args.args[0]

        self.assertEqual(result, {"submission": {"id": "sub-001"}})
        self.assertEqual(saved_assignment["status"], APPROVAL_ASSIGNMENT_APPROVED)
        self.assertTrue(saved_assignment["metadata_json"]["override_mode"])
        self.assertEqual(
            recorded_action["metadata_json"]["override_reason"],
            "Manual recovery for skipped review",
        )

    def test_apply_assignment_action_requires_override_reason_when_override_mode_is_used(self) -> None:
        service = _service(assignment=_assignment(status="APPROVED"))
        service.authorization_service.submission_approval_action_mode.return_value = (
            APPROVAL_ACTION_MODE_OVERRIDE
        )

        with self.assertRaisesRegex(Exception, "Override reason is required"):
            apply_assignment_action(
                service,
                "sub-001",
                "asg-001",
                {
                    "action": APPROVAL_ACTION_APPROVE,
                    "comments": "Admin override",
                },
                _actor(),
            )
