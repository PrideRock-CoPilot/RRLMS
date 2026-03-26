"""
Breadcrumbs: backend > tests > authorization access
Purpose: Verify submission and approval visibility checks use native approval assignments instead of legacy flattened approval steps.
Public contract: Covers the pure authorization predicates shared by submission reads, approval inbox access, and approval action endpoints.
"""
from __future__ import annotations

from unittest import TestCase

from backend.app.domain.constants import (
    APPROVAL_ACTION_MODE_OVERRIDE,
    ROLE_MANAGER,
)
from backend.app.lib.auth import ActorContext
from backend.app.lib.auth_models import RoleScope
from backend.app.services.authorization_access import (
    can_access_submission,
    can_access_submission_approval,
    submission_approval_action_mode,
)


# Section: authorization fixtures

def _actor(
    *,
    name: str = "Taylor Reviewer",
    email: str = "taylor@example.com",
    role: str = "ANALYST",
    access_granted: bool = True,
    role_scopes: tuple[RoleScope, ...] = (),
) -> ActorContext:
    return ActorContext(
        actor_id=email,
        actor_name=name,
        actor_email=email,
        actor_role=role,
        user_token="token-123",
        auth_mode="user",
        access_granted=access_granted,
        role_scopes=role_scopes,
    )


def _submission() -> dict[str, object]:
    return {
        "id": "sub-001",
        "submission_id": "SUB-001",
        "assigned_analyst": "Another Analyst",
        "current_owner_name": "Different Owner",
        "workflow_state": "ANALYST_PRODUCTION",
        "lob": "Commercial",
        "state": "MN",
    }


class AuthorizationAccessTests(TestCase):
    def test_can_access_submission_allows_pending_native_assignment_assignee(self) -> None:
        actor = _actor()

        allowed = can_access_submission(
            actor,
            _submission(),
            approval_assignments=[
                {
                    "status": "ACTIVE",
                    "assignee_name": "Taylor Reviewer",
                    "assignee_email": "taylor@example.com",
                    "assignee_role": "MANAGER",
                }
            ],
            minimum_role=ROLE_MANAGER,
        )

        self.assertTrue(allowed)

    def test_can_access_submission_does_not_treat_resolved_assignment_as_pending_access(self) -> None:
        actor = _actor()

        allowed = can_access_submission(
            actor,
            _submission(),
            approval_assignments=[
                {
                    "status": "APPROVED",
                    "assignee_name": "Taylor Reviewer",
                    "assignee_email": "taylor@example.com",
                    "assignee_role": "MANAGER",
                }
            ],
            minimum_role=ROLE_MANAGER,
        )

        self.assertFalse(allowed)

    def test_can_access_submission_approval_allows_native_role_match_with_scope(self) -> None:
        actor = _actor(
            name="Scoped Manager",
            email="manager@example.com",
            role="MANAGER",
            role_scopes=(
                RoleScope(
                    principal="manager@example.com",
                    role="MANAGER",
                    lob="Commercial",
                    state="MN",
                    submission_state="ANALYST_PRODUCTION",
                ),
            ),
        )

        allowed = can_access_submission_approval(
            actor,
            _submission(),
            {
                "status": "ACTIVE",
                "assignee_name": "Different Reviewer",
                "assignee_email": "different@example.com",
                "assignee_role": "MANAGER",
            },
        )

        self.assertTrue(allowed)

    def test_submission_approval_action_mode_returns_override_for_configured_role(self) -> None:
        actor = _actor(
            name="Admin User",
            email="admin@example.com",
            role="ADMIN",
        )

        action_mode = submission_approval_action_mode(
            actor,
            _submission(),
            {
                "status": "APPROVED",
                "assignee_name": "Different Reviewer",
                "assignee_email": "different@example.com",
                "assignee_role": "MANAGER",
            },
            override_roles=("ADMIN", "COMPLIANCE"),
        )

        self.assertEqual(action_mode, APPROVAL_ACTION_MODE_OVERRIDE)
