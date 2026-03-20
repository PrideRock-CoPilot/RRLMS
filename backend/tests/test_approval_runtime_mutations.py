"""
Breadcrumbs: backend > tests > approval runtime mutations
Purpose: Verify approval-runtime mutation helpers preserve update-safe behavior for delivery attempt telemetry.
Public contract: Covers focused mutation helpers that the notification runtime depends on during approval automation.
"""
from __future__ import annotations

from unittest import TestCase
from unittest.mock import Mock

from backend.app.lib.auth import ActorContext
from backend.app.repositories.approval_runtime_mutations import (
    save_notification_delivery_attempt,
)
from backend.app.sql import table_names as tables


def _actor() -> ActorContext:
    return ActorContext(
        actor_id="system",
        actor_name="System",
        actor_email="system@example.com",
        actor_role="SYSTEM",
        user_token="token-123",
        auth_mode="system",
        access_granted=True,
    )


# Section: approval-runtime mutation tests

class ApprovalRuntimeMutationTests(TestCase):
    def test_save_notification_delivery_attempt_uses_upsert_for_attempt_updates(self) -> None:
        repository = Mock()
        repository._upsert = Mock()
        repository._insert = Mock()

        record = save_notification_delivery_attempt(
            repository,
            {
                "id": "dlv-001",
                "notification_event_id": "notif-001",
                "provider": "log",
                "channel": "EMAIL",
                "status": "SENT",
                "attempt_number": 1,
            },
            _actor(),
        )

        repository._upsert.assert_called_once()
        repository._insert.assert_not_called()
        self.assertEqual(repository._upsert.call_args.args[0], tables.NOTIFICATION_DELIVERY_ATTEMPTS)
        self.assertEqual(record["id"], "dlv-001")
        self.assertEqual(record["status"], "SENT")
