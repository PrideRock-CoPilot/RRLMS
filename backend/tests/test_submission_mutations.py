"""
Breadcrumbs: backend > tests > submission mutations
Purpose: Verify submission bundle creation no longer writes legacy flattened approval rows during live submission creation.
Public contract: Covers focused submission-mutation behavior that changed as the native approval runtime became the only active write path.
"""
from __future__ import annotations

from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import Mock

from backend.app.repositories.submission_mutations import create_submission_bundle
from backend.app.sql import table_names as tables


# Section: submission mutation coverage

class SubmissionMutationTests(TestCase):
    def test_create_submission_bundle_skips_legacy_submission_approvals_table(self) -> None:
        repository = Mock()
        actor = SimpleNamespace(user_token="token-123")

        result = create_submission_bundle(
            repository,
            submission_record={"id": "sub-001"},
            task_records=[{"id": "task-001"}],
            artifact_records=[{"id": "art-001"}],
            comment_records=[{"id": "cmt-001"}],
            activity_records=[{"id": "act-001"}],
            actor=actor,
        )

        inserted_tables = [call.args[0] for call in repository._insert.call_args_list]

        self.assertEqual(result, {"submission": {"id": "sub-001"}})
        self.assertIn(tables.SUBMISSION_INSTANCES, inserted_tables)
        self.assertIn(tables.SUBMISSION_TASKS, inserted_tables)
        self.assertIn(tables.SUBMISSION_ARTIFACTS, inserted_tables)
        self.assertIn(tables.SUBMISSION_COMMENTS, inserted_tables)
        self.assertIn(tables.SUBMISSION_ACTIVITY, inserted_tables)
        self.assertNotIn(tables.SUBMISSION_APPROVALS, inserted_tables)
