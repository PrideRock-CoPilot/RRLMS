# Breadcrumbs: backend > app > services > access control service
# Purpose: Implement the access control service service behavior for the backend domain layer.
# Public contract: Exports the module surface used by adjacent features and callers.
from __future__ import annotations

from typing import Any

from fastapi import Request

from ..domain.constants import ACCESS_REQUEST_APPROVED, ACCESS_REQUEST_PENDING
from ..lib.auth import ActorContext
from ..lib.identity_directory import IdentityDirectory
from ..repositories.rrlms_repository import RrlmsRepository
from .access_control_agreements import (
    build_pending_user_agreements,
    build_user_agreements_for_user,
)
from .access_control_mappers import (
    map_access_request,
    map_directory_group,
    map_directory_user,
    map_role_assignment,
    map_user_agreement,
)



# Section: module implementation

class AccessControlService:
    def __init__(self, repository: RrlmsRepository, identity_directory: IdentityDirectory):
        self.repository = repository
        self.identity_directory = identity_directory

    def get_current_access_snapshot(self, actor: ActorContext) -> dict[str, Any]:
        pending_agreements = self.get_pending_user_agreements(
            actor.actor_email,
            user_token=actor.user_token,
        )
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
        acceptance_rows = self.repository.list_user_agreement_acceptance_rows(
            user_email,
            user_token=user_token,
        )
        agreement_rows = self.repository.list_user_agreement_rows(user_token=user_token)
        return build_pending_user_agreements(agreement_rows, acceptance_rows)

    def list_access_requests(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return [
            map_access_request(row)
            for row in self.repository.list_access_request_rows(user_token=user_token)
        ]

    def list_access_requests_for_requester(
        self,
        requester_email: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return [
            map_access_request(row)
            for row in self.repository.list_access_request_rows_for_requester(
                requester_email,
                user_token=user_token,
            )
        ]

    def submit_access_request(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        record = self.repository.create_access_request(
            {
                **payload,
                "requester_email": actor.actor_email,
                "requester_name": actor.actor_name,
                "request_status": ACCESS_REQUEST_PENDING,
            },
            user_token=actor.user_token,
        )
        return map_access_request(record)

    def review_access_request(self, request_id: str, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any] | None:
        record = self.repository.review_access_request(request_id, payload, actor)
        if not record:
            return None

        role_assignment_record: dict[str, Any] | None = None
        if record.get("request_status") == ACCESS_REQUEST_APPROVED and payload.get("approved_role"):
            source_rows = self.repository.list_access_request_rows(user_token=actor.user_token)
            request_row = next((row for row in source_rows if row.get("id") == request_id), None)
            if request_row:
                role_assignment_record = self.repository.create_role_assignment(
                    {
                        "assignment_type": "USER",
                        "principal_identifier": request_row.get("requester_email"),
                        "role_name": payload.get("approved_role"),
                        "effective_from": record.get("reviewed_at"),
                        "reason": f"Approved access request {request_id}",
                    },
                    actor,
                )
        return {
            "accessRequest": map_access_request(record),
            "roleAssignment": (
                map_role_assignment(role_assignment_record)
                if role_assignment_record is not None
                else None
            ),
        }

    def list_role_assignments(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return [
            map_role_assignment(row)
            for row in self.repository.list_role_assignment_rows(user_token=user_token)
        ]

    def create_role_assignment(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return map_role_assignment(self.repository.create_role_assignment(payload, actor))

    def deactivate_role_assignment(self, assignment_id: str, actor: ActorContext) -> dict[str, Any] | None:
        record = self.repository.deactivate_role_assignment(assignment_id, actor)
        if not record:
            return None
        return map_role_assignment(record)

    def list_user_agreements(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return [
            map_user_agreement(row)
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
        agreement_rows = self.repository.list_user_agreement_rows(user_token=user_token)
        return build_user_agreements_for_user(agreement_rows, acceptance_rows)

    def create_user_agreement(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return map_user_agreement(self.repository.create_user_agreement(payload, actor))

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
        return map_user_agreement(agreement)

    def build_admin_access_control(self, *, user_token: str | None = None) -> dict[str, Any]:
        return {
            "roleAssignments": self.list_role_assignments(user_token=user_token),
            "accessRequests": self.list_access_requests(user_token=user_token),
            "userAgreements": self.list_user_agreements(user_token=user_token),
            "directoryUsers": [
                map_directory_user(user)
                for user in self.identity_directory.list_users(limit=100)
            ],
            "directoryGroups": [
                map_directory_group(group)
                for group in self.identity_directory.list_groups(limit=100)
            ],
        }
