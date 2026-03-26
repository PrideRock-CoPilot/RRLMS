"""
Breadcrumbs: backend > tests > admin service
Purpose: Verify approval-history reads stay scoped to the actor's visible submissions.
Public contract: Covers the admin approval-history service behavior used by the manager-facing history screen.
"""
from __future__ import annotations

from unittest import TestCase

from backend.app.lib.auth import ActorContext, RoleScope
from backend.app.services.admin_service import AdminService


def _actor(
    *,
    name: str = "Scoped Manager",
    email: str = "manager@example.com",
    role: str = "MANAGER",
    role_scopes: tuple[RoleScope, ...] = (),
) -> ActorContext:
    return ActorContext(
        actor_id=email,
        actor_name=name,
        actor_email=email,
        actor_role=role,
        user_token="token-123",
        auth_mode="user",
        access_granted=True,
        role_scopes=role_scopes,
    )


class _FakeRepository:
    def __init__(self) -> None:
        self._approvals = [
            {
                "id": "approval-visible",
                "submission_id": "sub-visible",
                "report_name": "Visible Report",
                "step_name": "Manager Review",
                "approver_name": "Visible Manager",
                "approver_role": "MANAGER",
                "approval_status": "APPROVED",
                "comments": "Visible approval",
                "approved_at": "2026-03-20T12:00:00Z",
                "created_at": "2026-03-19T12:00:00Z",
            },
            {
                "id": "approval-hidden",
                "submission_id": "sub-hidden",
                "report_name": "Hidden Report",
                "step_name": "Manager Review",
                "approver_name": "Hidden Manager",
                "approver_role": "MANAGER",
                "approval_status": "DENIED",
                "comments": "Hidden approval",
                "approved_at": "2026-03-21T12:00:00Z",
                "created_at": "2026-03-20T12:00:00Z",
            },
        ]
        self._submissions = [
            {
                "id": "sub-visible",
                "submission_id": "SUB-001",
                "lob": "Medicaid",
                "state": "MN",
                "workflow_state": "MANAGER_REVIEW",
            },
            {
                "id": "sub-hidden",
                "submission_id": "SUB-002",
                "lob": "Medicare",
                "state": "IA",
                "workflow_state": "MANAGER_REVIEW",
            },
        ]

    def list_approval_history(self, *, user_token: str | None = None) -> list[dict[str, object]]:
        return list(self._approvals)

    def list_submissions(self, *, user_token: str | None = None) -> list[dict[str, object]]:
        return list(self._submissions)


class _FakeAuthorizationService:
    def can_access_submission(
        self,
        actor: ActorContext,
        submission: dict[str, object],
        *,
        minimum_role: str,
    ) -> bool:
        return actor.allows(
            lob=submission.get("lob"),
            state=submission.get("state"),
            submission_state=submission.get("workflow_state"),
            minimum_role=minimum_role,
        )


class AdminServiceApprovalHistoryTests(TestCase):
    def test_list_approval_history_returns_only_visible_submission_rows_for_scoped_manager(self) -> None:
        service = AdminService(_FakeRepository(), _FakeAuthorizationService())
        actor = _actor(
            role_scopes=(
                RoleScope(
                    principal="manager@example.com",
                    role="MANAGER",
                    lob="Medicaid",
                    state="MN",
                    submission_state="MANAGER_REVIEW",
                ),
            ),
        )

        approvals = service.list_approval_history(actor)

        self.assertEqual([item["id"] for item in approvals], ["approval-visible"])

    def test_export_approval_history_only_includes_visible_rows(self) -> None:
        service = AdminService(_FakeRepository(), _FakeAuthorizationService())
        actor = _actor(
            role_scopes=(
                RoleScope(
                    principal="manager@example.com",
                    role="MANAGER",
                    lob="Medicaid",
                    state="MN",
                    submission_state="MANAGER_REVIEW",
                ),
            ),
        )

        export_file = service.export_approval_history(actor, export_format="csv")
        csv_text = export_file.content.decode("utf-8")

        self.assertIn("approval-visible", csv_text)
        self.assertNotIn("approval-hidden", csv_text)