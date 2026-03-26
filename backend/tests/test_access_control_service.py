"""
Breadcrumbs: backend > tests > access control service
Purpose: Verify access-request review returns the updated request plus any role assignment created for immediate UI updates.
Public contract: Covers the access-control service review flow used by the admin access-review screen.
"""
from __future__ import annotations

from unittest import TestCase

from backend.app.lib.auth import ActorContext
from backend.app.services.access_control_service import AccessControlService


def _actor() -> ActorContext:
    return ActorContext(
        actor_id="admin@example.com",
        actor_name="Admin Reviewer",
        actor_email="admin@example.com",
        actor_role="ADMIN",
        user_token=None,
        auth_mode="user",
        access_granted=True,
    )


class _FakeRepository:
    def review_access_request(self, request_id, payload, actor):
        return {
            "id": request_id,
            "requester_email": "requester@example.com",
            "requester_name": "Requester Example",
            "requested_role": "ANALYST",
            "business_justification": "Need analyst access for regression testing.",
            "manager_email": "manager@example.com",
            "request_status": payload["request_status"],
            "submitted_at": "2026-03-23T14:10:00Z",
            "reviewed_at": "2026-03-23T15:00:00Z",
            "reviewed_by": actor.actor_email,
            "reviewer_comments": payload.get("reviewer_comments") or "",
            "approved_role": payload.get("approved_role"),
            "is_active": 1,
            "created_at": "2026-03-23T14:10:00Z",
            "updated_at": "2026-03-23T15:00:00Z",
        }

    def list_access_request_rows(self, *, user_token=None):
        return [
            {
                "id": "access-123",
                "requester_email": "requester@example.com",
                "requester_name": "Requester Example",
            }
        ]

    def create_role_assignment(self, payload, actor):
        return {
            "id": "assignment-123",
            "assignment_type": payload["assignment_type"],
            "principal_identifier": payload["principal_identifier"],
            "role_name": payload["role_name"],
            "effective_from": payload["effective_from"],
            "effective_until": None,
            "reason": payload["reason"],
            "created_by": actor.actor_email,
            "created_at": "2026-03-23T15:00:00Z",
            "updated_by": actor.actor_email,
            "updated_at": "2026-03-23T15:00:00Z",
            "is_active": 1,
        }


class AccessControlServiceTests(TestCase):
    def test_review_access_request_returns_access_request_and_created_role_assignment(self) -> None:
        service = AccessControlService(_FakeRepository(), identity_directory=object())

        result = service.review_access_request(
            "access-123",
            {
                "request_status": "APPROVED",
                "approved_role": "ANALYST",
                "reviewer_comments": "Approved for analyst UAT coverage.",
            },
            _actor(),
        )

        self.assertIsNotNone(result)
        self.assertEqual(result["accessRequest"]["id"], "access-123")
        self.assertEqual(result["accessRequest"]["requestStatus"], "APPROVED")
        self.assertEqual(result["roleAssignment"]["principalIdentifier"], "requester@example.com")
        self.assertEqual(result["roleAssignment"]["roleName"], "ANALYST")
