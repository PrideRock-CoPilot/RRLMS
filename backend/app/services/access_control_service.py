from __future__ import annotations

from typing import Any

from fastapi import Request

from ..domain.constants import ACCESS_REQUEST_APPROVED, ACCESS_REQUEST_PENDING
from ..lib.auth import ActorContext
from ..lib.identity_directory import IdentityDirectory
from ..repositories.rrlms_repository import RrlmsRepository


class AccessControlService:
    def __init__(self, repository: RrlmsRepository, identity_directory: IdentityDirectory):
        self.repository = repository
        self.identity_directory = identity_directory

    def get_current_access_snapshot(self, actor: ActorContext) -> dict[str, Any]:
        pending_agreements = self.get_pending_user_agreements(actor.actor_email, user_token=actor.user_token)
        access_requests = self.list_access_requests_for_requester(
            actor.actor_email,
            user_token=actor.user_token,
        )
        return {
            "actor": {
                "actorName": actor.actor_name,
                "actorEmail": actor.actor_email,
                "actorRole": actor.actor_role,
                "authMode": actor.auth_mode,
                "hasAccess": actor.access_granted,
                "directoryGroups": list(actor.directory_groups),
            },
            "pendingAgreements": pending_agreements,
            "accessRequests": access_requests,
        }

    def get_pending_user_agreements(
        self,
        user_email: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        accepted_versions = {
            (row.get("agreement_id"), row.get("agreement_version"))
            for row in self.repository.list_user_agreement_acceptance_rows(
                user_email,
                user_token=user_token,
            )
        }
        pending: list[dict[str, Any]] = []
        for row in self.repository.list_user_agreement_rows(user_token=user_token):
            if not row.get("requires_acceptance"):
                continue
            marker = (row.get("id"), row.get("version"))
            if marker in accepted_versions:
                continue
            pending.append(
                {
                    "id": row.get("id"),
                    "agreementType": row.get("agreement_type"),
                    "title": row.get("title"),
                    "content": row.get("content"),
                    "version": row.get("version"),
                    "effectiveFrom": row.get("effective_from"),
                }
            )
        return pending

    def list_access_requests(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return [
            self._map_access_request(row)
            for row in self.repository.list_access_request_rows(user_token=user_token)
        ]

    def list_access_requests_for_requester(
        self,
        requester_email: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return [
            self._map_access_request(row)
            for row in self.repository.list_access_request_rows_for_requester(
                requester_email,
                user_token=user_token,
            )
        ]

    def submit_access_request(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        directory_user = self.identity_directory.get_user_by_email(
            actor.actor_email,
            fallback_name=actor.actor_name,
        )
        record = self.repository.create_access_request(
            {
                **payload,
                "requester_email": actor.actor_email,
                "requester_name": directory_user.display_name if directory_user else actor.actor_name,
                "request_status": ACCESS_REQUEST_PENDING,
            },
            user_token=actor.user_token,
        )
        return self._map_access_request(record)

    def review_access_request(self, request_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        record = self.repository.review_access_request(request_id, payload, actor)
        if not record:
            return None

        if record.get("request_status") == ACCESS_REQUEST_APPROVED and payload.get("approved_role"):
            source_rows = self.repository.list_access_request_rows(user_token=actor.user_token)
            request_row = next((row for row in source_rows if row.get("id") == request_id), None)
            if request_row:
                self.repository.create_role_assignment(
                    {
                        "assignment_type": "USER",
                        "principal_identifier": request_row.get("requester_email"),
                        "role_name": payload.get("approved_role"),
                        "effective_from": record.get("reviewed_at"),
                        "reason": f"Approved access request {request_id}",
                    },
                    actor,
                )
        return self._map_access_request(record)

    def list_role_assignments(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return [
            self._map_role_assignment(row)
            for row in self.repository.list_role_assignment_rows(user_token=user_token)
        ]

    def create_role_assignment(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self._map_role_assignment(self.repository.create_role_assignment(payload, actor))

    def deactivate_role_assignment(self, assignment_id: str, actor: ActorContext) -> dict[str, Any] | None:
        record = self.repository.deactivate_role_assignment(assignment_id, actor)
        if not record:
            return None
        return self._map_role_assignment(record)

    def list_user_agreements(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return [
            self._map_user_agreement(row)
            for row in self.repository.list_user_agreement_rows(user_token=user_token)
        ]

    def list_user_agreements_for_user(
        self,
        user_email: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        acceptance_rows = self.repository.list_user_agreement_acceptance_rows(
            user_email,
            user_token=user_token,
        )
        accepted_versions: dict[tuple[Any, Any], dict[str, Any]] = {}
        for row in acceptance_rows:
            marker = (row.get("agreement_id"), row.get("agreement_version"))
            if marker not in accepted_versions:
                accepted_versions[marker] = row

        agreements: list[dict[str, Any]] = []
        for row in self.repository.list_user_agreement_rows(user_token=user_token):
            mapped = self._map_user_agreement(row)
            accepted_row = accepted_versions.get((row.get("id"), row.get("version")))
            mapped.update(
                {
                    "acceptedAt": accepted_row.get("accepted_at") if accepted_row else None,
                    "acceptedVersion": accepted_row.get("agreement_version") if accepted_row else None,
                    "isCurrentVersionAccepted": accepted_row is not None,
                    "isPendingAcceptance": bool(row.get("requires_acceptance", 0)) and accepted_row is None,
                }
            )
            agreements.append(mapped)

        return agreements

    def create_user_agreement(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self._map_user_agreement(self.repository.create_user_agreement(payload, actor))

    def accept_user_agreement(self, agreement_id: str, request: Request, actor: ActorContext) -> dict[str, Any] | None:
        agreement_rows = self.repository.list_user_agreement_rows(user_token=actor.user_token)
        agreement = next((row for row in agreement_rows if row.get("id") == agreement_id), None)
        if agreement is None:
            return None
        self.repository.accept_user_agreement(
            agreement_id,
            actor.actor_email,
            str(agreement.get("version") or "1.0"),
            request.headers.get("x-real-ip"),
            request.headers.get("user-agent"),
            user_token=actor.user_token,
        )
        return self._map_user_agreement(agreement)

    def build_admin_access_control(self, *, user_token: str | None = None) -> dict[str, Any]:
        return {
            "roleAssignments": self.list_role_assignments(user_token=user_token),
            "accessRequests": self.list_access_requests(user_token=user_token),
            "userAgreements": self.list_user_agreements(user_token=user_token),
            "directoryUsers": [
                {
                    "id": user.id,
                    "displayName": user.display_name,
                    "email": user.email,
                    "userName": user.user_name,
                    "groups": list(user.groups),
                }
                for user in self.identity_directory.list_users(limit=100)
            ],
            "directoryGroups": [
                {"id": group.id, "displayName": group.display_name}
                for group in self.identity_directory.list_groups(limit=100)
            ],
        }

    def _map_role_assignment(self, row: dict[str, Any]) -> dict[str, Any]:
        return {
            "id": row.get("id"),
            "assignmentType": row.get("assignment_type"),
            "principalIdentifier": row.get("principal_identifier"),
            "roleName": row.get("role_name"),
            "effectiveFrom": row.get("effective_from"),
            "effectiveUntil": row.get("effective_until"),
            "reason": row.get("reason") or "",
            "createdBy": row.get("created_by") or "",
            "createdAt": row.get("created_at") or "",
            "isActive": bool(row.get("is_active", 0)),
        }

    def _map_access_request(self, row: dict[str, Any]) -> dict[str, Any]:
        return {
            "id": row.get("id"),
            "requesterEmail": row.get("requester_email"),
            "requesterName": row.get("requester_name"),
            "requestedRole": row.get("requested_role"),
            "businessJustification": row.get("business_justification"),
            "managerEmail": row.get("manager_email"),
            "requestStatus": row.get("request_status"),
            "submittedAt": row.get("submitted_at"),
            "reviewedAt": row.get("reviewed_at"),
            "reviewedBy": row.get("reviewed_by"),
            "reviewerComments": row.get("reviewer_comments") or "",
            "approvedRole": row.get("approved_role"),
        }

    def _map_user_agreement(self, row: dict[str, Any]) -> dict[str, Any]:
        return {
            "id": row.get("id"),
            "agreementType": row.get("agreement_type"),
            "title": row.get("title"),
            "content": row.get("content"),
            "version": row.get("version"),
            "effectiveFrom": row.get("effective_from"),
            "effectiveUntil": row.get("effective_until"),
            "requiresAcceptance": bool(row.get("requires_acceptance", 0)),
            "createdBy": row.get("created_by") or "",
            "createdAt": row.get("created_at") or "",
            "isActive": bool(row.get("is_active", 0)),
        }
