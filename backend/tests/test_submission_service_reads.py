"""
Breadcrumbs: backend > tests > submission service reads
Purpose: Verify submission-detail task updates return a post-progression detail payload instead of a stale pre-progression snapshot.
Public contract: Covers the focused submission read-side mutation helper used by the submission detail task tab.
"""
from __future__ import annotations

from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import Mock, patch

from backend.app.lib.auth import ActorContext
from backend.app.services.submission_service_reads import update_submission_task


def _actor() -> ActorContext:
    return ActorContext(
        actor_id="analyst@example.com",
        actor_name="Analyst User",
        actor_email="analyst@example.com",
        actor_role="ANALYST",
        user_token="token-123",
        auth_mode="user",
        access_granted=True,
    )


class SubmissionServiceReadsTests(TestCase):
    def test_update_submission_task_returns_detail_after_workflow_progression(self) -> None:
        actor = _actor()
        repository = Mock()
        repository.list_submission_tasks.return_value = [
            {
                "id": "task-001",
                "step_order": 2,
                "status": "TODO",
            }
        ]
        repository.update_submission_task.return_value = {
            "id": "task-001",
            "status": "COMPLETED",
        }
        service = SimpleNamespace(repository=repository)

        with patch(
            "backend.app.services.submission_service_reads.require_visible_submission_record",
        ), patch(
            "backend.app.services.submission_service_reads.progress_workflow",
        ) as progress_workflow_mock, patch(
            "backend.app.services.submission_service_reads.get_submission_detail",
            return_value={"submission": {"id": "sub-001"}},
        ) as get_submission_detail_mock:
            result = update_submission_task(
                service,
                "sub-001",
                "task-001",
                {"status": "COMPLETED"},
                actor,
            )

        repository.update_submission_task.assert_called_once_with(
            "sub-001",
            "task-001",
            {"status": "COMPLETED"},
            actor,
        )
        progress_workflow_mock.assert_called_once()
        get_submission_detail_mock.assert_called_once_with(service, "sub-001", actor)
        self.assertEqual(result, {"submission": {"id": "sub-001"}})

