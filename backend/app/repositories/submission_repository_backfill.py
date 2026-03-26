# Breadcrumbs: backend > app > repositories > submission repository backfill
# Purpose: Hold submission approval backfill repository facade methods outside the top-level submissions mixin.
# Public contract: Exports SubmissionRepositoryBackfillMixin with submission approval backfill read and mutation entrypoints.
from __future__ import annotations

from typing import Any

from ..lib.auth import ActorContext
from .submission_approval_backfill import (
    get_submission_approval_backfill_row,
    list_active_submission_approval_backfill_rows,
    list_submission_approval_backfill_rows,
    save_submission_approval_backfill_row,
)


# Section: submission backfill repository facade

class SubmissionRepositoryBackfillMixin:
    def get_submission_approval_backfill_row(
        self,
        submission_id: str,
        approval_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return get_submission_approval_backfill_row(self, submission_id, approval_id, user_token=user_token)

    def list_submission_approval_backfill_rows(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_submission_approval_backfill_rows(self, submission_id, user_token=user_token)

    def list_active_submission_approval_backfill_rows(
        self,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_active_submission_approval_backfill_rows(self, user_token=user_token)

    def save_submission_approval_backfill_row(
        self,
        approval_record: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any]:
        return save_submission_approval_backfill_row(self, approval_record, actor)
