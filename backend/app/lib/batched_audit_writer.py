# Breadcrumbs: backend > app > lib > batched audit writer
# Purpose: Buffer audit events within a request and flush them as a single batch INSERT.
# Public contract: Exports AuditEventBuffer used by the repository layer to reduce per-event DB round trips.
from __future__ import annotations

from contextvars import ContextVar
from typing import Any


_audit_buffer_var: ContextVar[list[dict[str, Any]] | None] = ContextVar(
    "rrlms_audit_event_buffer",
    default=None,
)


class AuditEventBuffer:
    """Collects audit events during a request and writes them in one batch.

    When a request scope is active, ``stage()`` adds events to a per-request
    list stored in a ContextVar.  At the end of the request the instrumented
    route calls ``flush()`` which writes all staged events with a single
    ``execute_many`` call and clears the buffer.

    If no request scope is active (e.g. background jobs), ``stage()`` raises
    so the caller can fall back to an immediate write.
    """

    def begin_request(self) -> None:
        _audit_buffer_var.set([])

    def stage(self, record: dict[str, Any]) -> bool:
        """Add an audit record to the current request buffer.

        Returns True if the event was successfully staged.
        Returns False if no request buffer is active (caller should write immediately).
        """
        buffer = _audit_buffer_var.get()
        if buffer is None:
            return False
        buffer.append(record)
        return True

    def flush(self, repository: Any) -> int:
        """Write all buffered audit events as a batch INSERT and clear the buffer.

        Returns the number of events flushed.
        """
        buffer = _audit_buffer_var.get()
        if not buffer:
            _audit_buffer_var.set(None)
            return 0

        from ..sql import table_names as tables
        from ..repositories.base_records import normalize_value

        count = len(buffer)

        columns = list(buffer[0].keys())
        table = repository.qualify(tables.AUDIT_LOG)
        placeholders = ", ".join(["?"] * len(columns))
        col_list = ", ".join(columns)
        sql = f"INSERT INTO {table} ({col_list}) VALUES ({placeholders})"

        param_rows = [
            [normalize_value(record[col]) for col in columns]
            for record in buffer
        ]

        repository.db.execute_many(sql, param_rows, operation_name="batch_insert:AUDIT_LOG")

        _audit_buffer_var.set(None)
        return count

    def discard(self) -> int:
        """Drop buffered events without writing (e.g. on request error).

        Returns the number of discarded events.
        """
        buffer = _audit_buffer_var.get()
        _audit_buffer_var.set(None)
        return len(buffer) if buffer else 0

    @property
    def pending_count(self) -> int:
        buffer = _audit_buffer_var.get()
        return len(buffer) if buffer else 0


__all__ = ["AuditEventBuffer"]
