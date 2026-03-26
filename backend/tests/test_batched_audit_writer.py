# Breadcrumbs: backend > tests > test batched audit writer
"""Tests for AuditEventBuffer: per-request audit event batching."""
from __future__ import annotations

from unittest import TestCase
from unittest.mock import MagicMock

from backend.app.lib.batched_audit_writer import AuditEventBuffer


class _FakeRepository:
    """Minimal stand-in that records execute_many calls."""

    def __init__(self) -> None:
        self.db = MagicMock()
        self._schema_prefix = "test_schema"

    def qualify(self, table: str) -> str:
        return f"{self._schema_prefix}.{table}"


def _sample_record(label: str = "r1") -> dict:
    return {
        "id": f"audit-{label}",
        "entity_type": "submission",
        "entity_id": "sub-001",
        "action": "CREATE",
        "actor_id": "user@example.com",
        "actor_name": "Test User",
        "actor_role": "ADMIN",
        "reason": "",
        "comments": "",
        "changes_json": {},
        "created_at": "2025-01-01T00:00:00Z",
    }


class AuditEventBufferScopeTests(TestCase):
    """Verify begin_request / stage / flush lifecycle."""

    def setUp(self) -> None:
        self.buffer = AuditEventBuffer()
        # Clean up any leftover ContextVar state from other tests.
        self.buffer.discard()

    def test_stage_returns_false_when_no_scope(self) -> None:
        result = self.buffer.stage(_sample_record())
        self.assertFalse(result)

    def test_stage_returns_true_after_begin_request(self) -> None:
        self.buffer.begin_request()
        result = self.buffer.stage(_sample_record())
        self.assertTrue(result)
        self.buffer.discard()

    def test_pending_count_reflects_staged_events(self) -> None:
        self.buffer.begin_request()
        self.assertEqual(self.buffer.pending_count, 0)
        self.buffer.stage(_sample_record("a"))
        self.buffer.stage(_sample_record("b"))
        self.assertEqual(self.buffer.pending_count, 2)
        self.buffer.discard()

    def test_pending_count_zero_when_no_scope(self) -> None:
        self.assertEqual(self.buffer.pending_count, 0)


class AuditEventBufferFlushTests(TestCase):
    """Verify flush writes events as a batch and clears the buffer."""

    def setUp(self) -> None:
        self.buffer = AuditEventBuffer()
        self.buffer.discard()
        self.repo = _FakeRepository()

    def test_flush_with_no_scope_returns_zero(self) -> None:
        count = self.buffer.flush(self.repo)
        self.assertEqual(count, 0)
        self.repo.db.execute_many.assert_not_called()

    def test_flush_empty_buffer_returns_zero(self) -> None:
        self.buffer.begin_request()
        count = self.buffer.flush(self.repo)
        self.assertEqual(count, 0)
        self.repo.db.execute_many.assert_not_called()

    def test_flush_writes_staged_events_and_clears(self) -> None:
        self.buffer.begin_request()
        self.buffer.stage(_sample_record("e1"))
        self.buffer.stage(_sample_record("e2"))
        self.buffer.stage(_sample_record("e3"))

        count = self.buffer.flush(self.repo)

        self.assertEqual(count, 3)
        self.repo.db.execute_many.assert_called_once()

        call_args = self.repo.db.execute_many.call_args
        sql = call_args[0][0]
        param_rows = call_args[0][1]

        self.assertIn("INSERT INTO", sql)
        self.assertEqual(len(param_rows), 3)

        # Buffer should be cleared after flush.
        self.assertEqual(self.buffer.pending_count, 0)

    def test_flush_uses_qualified_table_name(self) -> None:
        self.buffer.begin_request()
        self.buffer.stage(_sample_record())

        self.buffer.flush(self.repo)

        sql = self.repo.db.execute_many.call_args[0][0]
        self.assertIn("test_schema.", sql)

    def test_flush_passes_operation_name(self) -> None:
        self.buffer.begin_request()
        self.buffer.stage(_sample_record())

        self.buffer.flush(self.repo)

        kwargs = self.repo.db.execute_many.call_args[1]
        self.assertEqual(kwargs.get("operation_name"), "batch_insert:AUDIT_LOG")


class AuditEventBufferDiscardTests(TestCase):
    """Verify discard drops events without writing."""

    def setUp(self) -> None:
        self.buffer = AuditEventBuffer()
        self.buffer.discard()

    def test_discard_returns_count_of_dropped_events(self) -> None:
        self.buffer.begin_request()
        self.buffer.stage(_sample_record("x1"))
        self.buffer.stage(_sample_record("x2"))

        dropped = self.buffer.discard()

        self.assertEqual(dropped, 2)
        self.assertEqual(self.buffer.pending_count, 0)

    def test_discard_with_no_scope_returns_zero(self) -> None:
        dropped = self.buffer.discard()
        self.assertEqual(dropped, 0)

    def test_discard_with_empty_buffer_returns_zero(self) -> None:
        self.buffer.begin_request()
        dropped = self.buffer.discard()
        self.assertEqual(dropped, 0)


class AuditEventBufferRequestLifecycleTests(TestCase):
    """Verify typical request lifecycle: begin → stage → flush → repeat."""

    def setUp(self) -> None:
        self.buffer = AuditEventBuffer()
        self.buffer.discard()
        self.repo = _FakeRepository()

    def test_multiple_request_cycles(self) -> None:
        # First request cycle.
        self.buffer.begin_request()
        self.buffer.stage(_sample_record("r1"))
        count_1 = self.buffer.flush(self.repo)
        self.assertEqual(count_1, 1)

        # Second request cycle.
        self.buffer.begin_request()
        self.buffer.stage(_sample_record("r2"))
        self.buffer.stage(_sample_record("r3"))
        count_2 = self.buffer.flush(self.repo)
        self.assertEqual(count_2, 2)

        self.assertEqual(self.repo.db.execute_many.call_count, 2)

    def test_begin_request_resets_buffer(self) -> None:
        self.buffer.begin_request()
        self.buffer.stage(_sample_record("leftover"))
        # Simulate a new request without flushing the previous one.
        self.buffer.begin_request()
        self.assertEqual(self.buffer.pending_count, 0)
