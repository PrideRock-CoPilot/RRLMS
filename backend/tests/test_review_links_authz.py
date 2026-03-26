"""
Breadcrumbs: backend > tests > review links authz
Purpose: Verify review-link resolve/consume behavior enforces closed-by-default app access and prevents token misuse.
Public contract:
- Review-link resolve requires `access_granted`.
- Token invalid/mismatched should behave like "not found" (404 style).
"""

from __future__ import annotations

from datetime import date
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase

from fastapi.testclient import TestClient

from backend.app.config import Settings
from backend.app.main import create_application
from backend.app.ops.runtime_bootstrap import bootstrap_runtime
from backend.app.repositories.rrlms_repository import RrlmsRepository
from backend.app.lib.auth_models import ActorContext, RoleScope


def _wildcard_scope(principal: str, role: str) -> dict[str, str]:
    return {
        "principal": principal,
        "role": role,
        "lob": "*",
        "state": "*",
        "submission_state": "*",
    }


class ReviewLinksAuthZTests(TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls._temp_dir = TemporaryDirectory()
        temp_path = Path(cls._temp_dir.name)
        # Minimal SPA shell so review-link handlers can serve the 404 page in browser UX paths.
        (temp_path / "index.html").write_text("<!doctype html><html><body></body></html>", encoding="utf-8")

        # Used to create a submission (route-level ROLE_ANALYST checks).
        cls.ANALYST_1 = "analyst-1@rrlms.local"
        cls.ANALYST_2 = "analyst-2@rrlms.local"
        cls.NO_ACCESS = "no-access@rrlms.local"
        # Dev seed creates native approval assignments for these user emails.
        cls.SEED_ASSIGNEES: list[str] = [
            "emily.davis@rrlms.local",
            "robert.williams@rrlms.local",
            "sarah.johnson@rrlms.local",
        ]

        role_scopes = [
            _wildcard_scope("admin-1@rrlms.local", "ADMIN"),
            _wildcard_scope("manager-1@rrlms.local", "MANAGER"),
            _wildcard_scope(cls.ANALYST_1, "ANALYST"),
            _wildcard_scope(cls.ANALYST_2, "ANALYST"),
            *(_wildcard_scope(email, "ANALYST") for email in cls.SEED_ASSIGNEES),
        ]

        cls.settings = Settings(
            app_name="RRLMS API",
            api_port=3101,
            data_backend="sqlite",
            sqlite_path=temp_path / "rrlms-review-links.db",
            databricks_use_resource_bindings=False,
            databricks_host=None,
            databricks_client_id=None,
            databricks_client_secret=None,
            databricks_token=None,
            databricks_http_path=None,
            databricks_sql_warehouse_id=None,
            databricks_sql_gateway_idle_ttl_seconds=300,
            databricks_sql_gateway_max_idle_per_key=1,
            authorization_cache_ttl_seconds=60,
            identity_cache_ttl_seconds=300,
            databricks_catalog="main",
            databricks_schema="rrlms",
            genie_space_id=None,
            table_prefix="RRLMS_",
            table_format="delta",
            enable_lakebase=False,
            cors_origin="http://testserver",
            enable_dev_seed=True,
            frontend_dist_dir=temp_path,
            serve_frontend=True,
            use_databricks_user_auth=True,
            local_dev_auth_mode="disabled",
            local_dev_user_name="Local User",
            local_dev_user_email="local@rrlms.local",
            local_dev_user_token="local-token",
            role_scopes_json=json.dumps(role_scopes),
            system_actor_name="RRLMS System",
            system_actor_email="system@rrlms.local",
            system_actor_role="ADMIN",
            default_user_role="REQUESTER",
            app_base_url="http://testserver",
            notification_sink="disabled",
            notification_smtp_host=None,
            notification_smtp_port=25,
            notification_smtp_username=None,
            notification_smtp_password=None,
            notification_sender_email=None,
            notification_sender_name="RRLMS",
            notification_smtp_use_tls=True,
        )

        repository = RrlmsRepository(cls.settings)
        try:
            bootstrap_runtime(repository)
        finally:
            repository.close()

        cls.app = create_application(cls.settings)
        cls.client = TestClient(cls.app)
        cls.client.__enter__()

    @classmethod
    def tearDownClass(cls) -> None:
        cls.client.__exit__(None, None, None)
        cls._temp_dir.cleanup()

    @staticmethod
    def _headers(email: str, display_name: str) -> dict[str, str]:
        return {
            "x-forwarded-access-token": f"token-{email}",
            "x-forwarded-email": email,
            "x-forwarded-preferred-username": display_name,
            "accept": "application/json",
        }

    def _first_report_id(self) -> str:
        response = self.client.get(
            "/api/catalog",
            headers=self._headers(self.ANALYST_1, "Analyst One"),
        )
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertTrue(payload)
        return str(payload[0]["id"])

    def _create_submission(self) -> str:
        today = date.today().isoformat()
        report_id = self._first_report_id()
        response = self.client.post(
            f"/api/catalog/{report_id}/submissions",
            headers=self._headers(self.ANALYST_1, "Analyst One"),
            json={
                "period_start": today,
                "period_end": today,
                "report_format": "CSV",
                "comments": "Review-link authz test",
                "artifact_url": "https://example.com/artifact.csv",
                "artifact_name": "Artifact CSV",
            },
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        # catalog_routes returns `id` at the top-level for submission id
        return str(data["id"])

    def _issue_token_for_assignment(self, *, submission_id: str, assignment_assignee_email: str) -> str:
        service = self.app.state.service
        assignments = service.repository.list_submission_approval_assignments(
            submission_id,
            user_token=f"token-{self.ANALYST_1}",
        )

        matching = next(
            (a for a in assignments if str(a.get("assignee_email") or "").strip().lower() == assignment_assignee_email.lower()),
            None,
        )
        if matching is None:
            raise AssertionError(
                f"Dev seed did not create an approval assignment for {assignment_assignee_email}. "
                f"Found assignees: {[a.get('assignee_email') for a in assignments]}"
            )

        # Token record is not meant to be actor-bound; it should only be usable after authorization checks.
        # For issuing, we can use the configured system actor (app-mode) since token issuance itself is not a security boundary.
        actor = ActorContext(
            actor_id=self.settings.system_actor_email.lower(),
            actor_name=self.settings.system_actor_name,
            actor_email=self.settings.system_actor_email,
            actor_role=self.settings.system_actor_role,
            user_token=None,
            auth_mode="app",
            access_granted=True,
            directory_groups=(),
            role_scopes=(
                RoleScope(
                    principal=self.settings.system_actor_email.lower(),
                    role=self.settings.system_actor_role,
                    lob="*",
                    state="*",
                    submission_state="*",
                    source="system",
                ),
            ),
        )

        review_links = service.review_links
        token_record = review_links.issue_assignment_link(matching, actor)
        return str(token_record["token"])

    def test_review_link_requires_access_granted(self) -> None:
        submission_id = self._create_submission()

        # Issue a token for the first seed assignee in the created workflow.
        assignments = self.app.state.service.repository.list_submission_approval_assignments(
            submission_id,
            user_token=f"token-{self.ANALYST_1}",
        )
        assignees = [str(a.get("assignee_email") or "").strip() for a in assignments if a.get("assignee_email")]
        self.assertTrue(assignees)
        token = self._issue_token_for_assignment(submission_id=submission_id, assignment_assignee_email=assignees[0])

        response = self.client.get(
            f"/api/review-links/{token}",
            headers=self._headers(self.NO_ACCESS, "No Access User"),
        )
        self.assertEqual(response.status_code, 403)

    def test_review_link_wrong_actor_returns_404(self) -> None:
        submission_id = self._create_submission()

        service = self.app.state.service
        assignments = service.repository.list_submission_approval_assignments(
            submission_id,
            user_token=f"token-{self.ANALYST_1}",
        )
        assignees = [str(a.get("assignee_email") or "").strip() for a in assignments if a.get("assignee_email")]
        self.assertTrue(assignees)
        assignee_email = assignees[0]
        mismatch_email = next((email for email in assignees[1:] if email and email != assignee_email), None)
        self.assertIsNotNone(mismatch_email)

        token = self._issue_token_for_assignment(submission_id=submission_id, assignment_assignee_email=assignee_email)  # type: ignore[arg-type]

        response = self.client.get(
            f"/api/review-links/{token}",
            headers=self._headers(mismatch_email, "Analyst Mismatch"),  # type: ignore[arg-type]
        )
        self.assertEqual(response.status_code, 404)

    def test_review_link_correct_actor_succeeds_json(self) -> None:
        submission_id = self._create_submission()

        assignments = self.app.state.service.repository.list_submission_approval_assignments(
            submission_id,
            user_token=f"token-{self.ANALYST_1}",
        )
        assignees = [str(a.get("assignee_email") or "").strip() for a in assignments if a.get("assignee_email")]
        self.assertTrue(assignees)
        assignee_email = assignees[0]

        token = self._issue_token_for_assignment(submission_id=submission_id, assignment_assignee_email=assignee_email)  # type: ignore[arg-type]

        response = self.client.get(
            f"/api/review-links/{token}",
            headers=self._headers(assignee_email, "Seed Assignee"),
        )
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertIn("context_path", payload)
        self.assertTrue(str(payload["context_path"]).startswith("/submission/"))

    def test_review_link_wrong_actor_renders_404_for_html_ux(self) -> None:
        submission_id = self._create_submission()
        service = self.app.state.service

        assignments = service.repository.list_submission_approval_assignments(
            submission_id,
            user_token=f"token-{self.ANALYST_1}",
        )
        assignees = [str(a.get("assignee_email") or "").strip() for a in assignments if a.get("assignee_email")]
        self.assertTrue(assignees)
        assignee_email = assignees[0]
        mismatch_email = next((email for email in assignees[1:] if email and email != assignee_email), None)
        self.assertIsNotNone(mismatch_email)

        token = self._issue_token_for_assignment(
            submission_id=submission_id,
            assignment_assignee_email=assignee_email,
        )

        html_headers = self._headers(mismatch_email, "Analyst Mismatch")  # type: ignore[arg-type]
        html_headers["accept"] = "text/html"

        response = self.client.get(
            f"/api/review-links/{token}",
            headers=html_headers,
            follow_redirects=False,
        )
        self.assertEqual(response.status_code, 404)

    def test_review_link_correct_actor_redirects_for_html_ux(self) -> None:
        submission_id = self._create_submission()
        service = self.app.state.service

        assignments = service.repository.list_submission_approval_assignments(
            submission_id,
            user_token=f"token-{self.ANALYST_1}",
        )
        assignees = [str(a.get("assignee_email") or "").strip() for a in assignments if a.get("assignee_email")]
        self.assertTrue(assignees)
        assignee_email = assignees[0]

        token = self._issue_token_for_assignment(
            submission_id=submission_id,
            assignment_assignee_email=assignee_email,
        )

        html_headers = self._headers(assignee_email, "Seed Assignee")
        html_headers["accept"] = "text/html"

        response = self.client.get(
            f"/api/review-links/{token}",
            headers=html_headers,
            follow_redirects=False,
        )
        self.assertEqual(response.status_code, 302)
        self.assertTrue(response.headers.get("location", "").startswith("/submission/"))

