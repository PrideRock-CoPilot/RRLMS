# Breadcrumbs: backend > app > services > review link service
# Purpose: Issue, resolve, and consume secure approval review links without bypassing application authorization.
# Public contract: Exports ReviewLinkService used by notification delivery, approval runtime, and review-link APIs.
from __future__ import annotations

from datetime import timedelta
import hashlib
import secrets
from typing import Any

from fastapi import HTTPException

from ..config import Settings
from ..lib.auth import ActorContext
from ..repositories.base import utc_now_iso
from ..repositories.rrlms_repository import RrlmsRepository
from .authorization_access import can_access_submission_approval
from .submission_timeline import parse_date


# Section: review-link orchestration

class ReviewLinkService:
    def __init__(self, repository: RrlmsRepository, settings: Settings):
        self.repository = repository
        self.settings = settings

    def issue_assignment_link(
        self,
        assignment: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, str]:
        raw_token = secrets.token_urlsafe(32)
        path = f"/submission/{assignment['submission_id']}?tab=workflow&assignmentId={assignment['id']}"
        record = self.repository.save_review_link_token(
            {
                "approval_assignment_id": assignment["id"],
                "token_hash": self._hash_token(raw_token),
                "expires_at": (parse_date(utc_now_iso()) + timedelta(days=14)).isoformat(),
                "context_path": path,
            },
            actor,
        )
        return {
            "token_id": record["id"],
            "token": raw_token,
            "url": f"{self.settings.app_base_url}/api/review-links/{raw_token}",
            "context_path": path,
        }

    def resolve_token(self, raw_token: str, actor: ActorContext) -> dict[str, Any]:
        record = self.repository.get_review_link_by_token_hash(self._hash_token(raw_token))
        if not record:
            raise HTTPException(status_code=404, detail="Review link not found")
        if record.get("revoked_at"):
            # Token issues should behave like "not found" to avoid leaking token validity.
            raise HTTPException(status_code=404, detail="Review link not found")
        if record.get("expires_at") and record["expires_at"] < utc_now_iso():
            raise HTTPException(status_code=404, detail="Review link not found")

        assignment = self.repository.get_approval_assignment(
            record["approval_assignment_id"],
            user_token=actor.user_token,
        )
        if not assignment:
            raise HTTPException(status_code=404, detail="Approval assignment not found")

        submission = self.repository.get_submission_instance(
            assignment["submission_id"],
            user_token=actor.user_token,
        )
        if not submission or not can_access_submission_approval(actor, submission, assignment):
            # Mismatch should look like the token doesn't exist.
            raise HTTPException(status_code=404, detail="Review link not found")

        updated = {**record, "last_validated_at": utc_now_iso()}
        self.repository.save_review_link_token(updated, actor)
        return {
            "review_link": updated,
            "assignment": assignment,
            "submission_id": assignment["submission_id"],
            "context_path": record["context_path"],
        }

    def consume_token(self, raw_token: str, actor: ActorContext) -> dict[str, Any]:
        record = self.resolve_token(raw_token, actor)
        stored = record["review_link"]
        updated = {
            **stored,
            "consumed_at": stored.get("consumed_at") or utc_now_iso(),
        }
        self.repository.save_review_link_token(updated, actor)
        return record

    @staticmethod
    def _hash_token(raw_token: str) -> str:
        return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


__all__ = ["ReviewLinkService"]
