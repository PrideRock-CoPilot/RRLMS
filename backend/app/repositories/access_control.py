# Breadcrumbs: backend > app > repositories > access control
# Purpose: Own the access control persistence behavior for the backend data layer.
# Public contract: Exports the module surface used by adjacent features and callers.
from __future__ import annotations

from typing import Any
from uuid import uuid4

from ..lib.auth import ActorContext
from ..sql import table_names as tables
from .base import utc_now_iso



# Section: module implementation

class AccessControlRepositoryMixin:
    def list_role_assignment_rows(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return self._fetch_all_sql(
            "access_control/select_active_role_assignments.sql",
            user_token=user_token,
            table=self.qualify(tables.ROLE_ASSIGNMENTS),
        )

    def list_access_request_rows(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return self._fetch_all_sql(
            "access_control/select_active_access_requests.sql",
            user_token=user_token,
            table=self.qualify(tables.ACCESS_REQUESTS),
        )

    def list_access_request_rows_for_requester(
        self,
        requester_email: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return self._fetch_all_sql(
            "access_control/select_access_requests_by_requester.sql",
            [requester_email],
            user_token=user_token,
            table=self.qualify(tables.ACCESS_REQUESTS),
        )

    def list_user_agreement_rows(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return self._fetch_all_sql(
            "access_control/select_active_user_agreements.sql",
            user_token=user_token,
            table=self.qualify(tables.USER_AGREEMENTS),
        )

    def list_user_agreement_acceptance_rows(
        self,
        user_email: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return self._fetch_all_sql(
            "access_control/select_user_agreement_acceptance_by_user.sql",
            [user_email],
            user_token=user_token,
            table=self.qualify(tables.USER_AGREEMENT_ACCEPTANCE),
        )

    def create_role_assignment(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        now = utc_now_iso()
        record = {
            "id": payload.get("id") or f"assignment-{uuid4().hex[:10]}",
            "assignment_type": payload.get("assignment_type", "USER"),
            "principal_identifier": payload.get("principal_identifier", ""),
            "role_name": payload.get("role_name", "REQUESTER"),
            "effective_from": payload.get("effective_from") or now,
            "effective_until": payload.get("effective_until"),
            "reason": payload.get("reason") or "",
            "is_active": 1,
            "created_at": now,
            "updated_at": now,
            "created_by": actor.actor_email,
            "updated_by": actor.actor_email,
        }
        self._insert(tables.ROLE_ASSIGNMENTS, record, user_token=actor.user_token)
        self._create_audit_event("role_assignment", record["id"], "CREATE", actor, changes=record)
        return record

    def deactivate_role_assignment(self, assignment_id: str, actor: ActorContext) -> dict[str, Any] | None:
        existing = self._fetch_one_sql(
            "shared/select_existing_id.sql",
            [assignment_id],
            user_token=actor.user_token,
            table=self.qualify(tables.ROLE_ASSIGNMENTS),
        )
        if not existing:
            return None

        record = {
            "id": assignment_id,
            "is_active": 0,
            "updated_at": utc_now_iso(),
            "updated_by": actor.actor_email,
        }
        self._update(tables.ROLE_ASSIGNMENTS, record, user_token=actor.user_token)
        self._create_audit_event("role_assignment", assignment_id, "DEACTIVATE", actor, changes=record)
        return record

    def create_access_request(
        self,
        payload: dict[str, Any],
        *,
        user_token: str | None = None,
    ) -> dict[str, Any]:
        now = utc_now_iso()
        record = {
            "id": payload.get("id") or f"access-{uuid4().hex[:10]}",
            "requester_email": payload.get("requester_email", ""),
            "requester_name": payload.get("requester_name", ""),
            "requested_role": payload.get("requested_role"),
            "business_justification": payload.get("business_justification", ""),
            "manager_email": payload.get("manager_email"),
            "request_status": payload.get("request_status") or "PENDING",
            "submitted_at": now,
            "reviewed_at": None,
            "reviewed_by": None,
            "reviewer_comments": None,
            "approved_role": None,
            "is_active": 1,
            "created_at": now,
            "updated_at": now,
        }
        self._insert(tables.ACCESS_REQUESTS, record, user_token=user_token)
        return record

    def review_access_request(self, request_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        existing = self._fetch_one_sql(
            "shared/select_existing_id.sql",
            [request_id],
            user_token=actor.user_token,
            table=self.qualify(tables.ACCESS_REQUESTS),
        )
        if not existing:
            return None

        now = utc_now_iso()
        record = {
            "id": request_id,
            "request_status": payload.get("request_status", "DENIED"),
            "reviewed_at": now,
            "reviewed_by": actor.actor_email,
            "reviewer_comments": payload.get("reviewer_comments") or "",
            "approved_role": payload.get("approved_role"),
            "updated_at": now,
            "is_active": 1,
        }
        self._update(tables.ACCESS_REQUESTS, record, user_token=actor.user_token)
        self._create_audit_event("access_request", request_id, record["request_status"], actor, changes=record)
        return record

    def create_user_agreement(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        now = utc_now_iso()
        record = {
            "id": payload.get("id") or f"agreement-{uuid4().hex[:10]}",
            "agreement_type": payload.get("agreement_type", "CUSTOM"),
            "title": payload.get("title", ""),
            "content": payload.get("content", ""),
            "version": payload.get("version", "1.0"),
            "effective_from": payload.get("effective_from") or now,
            "effective_until": payload.get("effective_until"),
            "requires_acceptance": 1 if payload.get("requires_acceptance", True) else 0,
            "is_active": 1,
            "created_at": now,
            "updated_at": now,
            "created_by": actor.actor_email,
            "updated_by": actor.actor_email,
        }
        self._insert(tables.USER_AGREEMENTS, record, user_token=actor.user_token)
        self._create_audit_event("user_agreement", record["id"], "CREATE", actor, changes=record)
        return record

    def accept_user_agreement(
        self,
        agreement_id: str,
        user_email: str,
        agreement_version: str,
        ip_address: str | None,
        user_agent: str | None,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any]:
        now = utc_now_iso()
        record = {
            "id": f"accept-{uuid4().hex[:10]}",
            "user_email": user_email,
            "agreement_id": agreement_id,
            "agreement_version": agreement_version,
            "accepted_at": now,
            "ip_address": ip_address,
            "user_agent": user_agent,
            "is_active": 1,
            "created_at": now,
        }
        self._insert(tables.USER_AGREEMENT_ACCEPTANCE, record, user_token=user_token)
        return record