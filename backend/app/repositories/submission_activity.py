# Breadcrumbs: backend > app > repositories > submission activity
# Purpose: Own submission activity write helpers for the repository layer.
# Public contract: Exports submission activity helpers used by submission mutations and the repository facade.
from __future__ import annotations

from uuid import uuid4

from ..sql import table_names as tables
from .base import utc_now_iso


def add_submission_activity(
    repository,
    submission_id: str,
    action: str,
    actor_name: str,
    details: str,
    *,
    user_token: str | None = None,
) -> dict[str, object]:
    record = {
        "id": f"ACT-{uuid4().hex[:8].upper()}",
        "submission_id": submission_id,
        "action": action,
        "actor": actor_name,
        "timestamp": utc_now_iso(),
        "details": details,
        "is_active": 1,
    }
    repository._insert(tables.SUBMISSION_ACTIVITY, record, user_token=user_token)
    return record


__all__ = ["add_submission_activity"]
