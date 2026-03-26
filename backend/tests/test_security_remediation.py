# Breadcrumbs: backend > tests > test security remediation
# Purpose: Implement the test security remediation module for this repository area.
# Public contract: Exports the module surface used by adjacent features and callers.
from __future__ import annotations

from datetime import date
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from fastapi.testclient import TestClient

from backend.app.config import Settings
from backend.app.lib.tabular_exports import build_tabular_export
from backend.app.main import create_application
from backend.app.ops.runtime_bootstrap import bootstrap_runtime
from backend.app.repositories.rrlms_repository import RrlmsRepository



# Section: module implementation

def _wildcard_scope(principal: str, role: str) -> dict[str, str]:
    return {
        "principal": principal,
        "role": role,
        "lob": "*",
        "state": "*",
        "submission_state": "*",
    }


class SecurityRemediationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls._temp_dir = TemporaryDirectory()
        temp_path = Path(cls._temp_dir.name)
        role_scopes = [
            _wildcard_scope("admin-1@rrlms.local", "ADMIN"),
            _wildcard_scope("manager-1@rrlms.local", "MANAGER"),
            _wildcard_scope("manager-2@rrlms.local", "MANAGER"),
            _wildcard_scope("analyst-1@rrlms.local", "ANALYST"),
        ]
        settings = Settings(
            app_name="RRLMS API",
            api_port=3101,
            data_backend="sqlite",
            sqlite_path=temp_path / "rrlms-security-tests.db",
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
            serve_frontend=False,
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
        repository = RrlmsRepository(settings)
        try:
            bootstrap_runtime(repository)
        finally:
            repository.close()
        cls.client = TestClient(create_application(settings))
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
        }

    def _first_report_id(self) -> str:
        response = self.client.get(
            "/api/catalog",
            headers=self._headers("analyst-1@rrlms.local", "Analyst One"),
        )
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertTrue(payload)
        return str(payload[0]["id"])

    def test_public_access_snapshot_stays_available_and_anonymous(self) -> None:
        health_response = self.client.get("/api/health")
        self.assertEqual(health_response.status_code, 200)

        access_response = self.client.get("/api/me/access")
        self.assertEqual(access_response.status_code, 200)
        payload = access_response.json()
        self.assertEqual(payload["actor"]["authMode"], "anonymous")
        self.assertFalse(payload["actor"]["hasAccess"])

    def test_protected_routes_fail_closed_for_anonymous_requests(self) -> None:
        catalog_response = self.client.get("/api/catalog")
        self.assertEqual(catalog_response.status_code, 401)

        agreements_response = self.client.get("/api/me/agreements")
        self.assertEqual(agreements_response.status_code, 401)

        access_request_response = self.client.post(
            "/api/access-requests",
            json={
                "business_justification": "Need analyst access for monthly reporting.",
                "requested_role": "ANALYST",
            },
        )
        self.assertEqual(access_request_response.status_code, 401)

    def test_non_admin_cannot_read_admin_surfaces(self) -> None:
        response = self.client.get(
            "/api/email-templates",
            headers=self._headers("manager-1@rrlms.local", "Manager One"),
        )
        self.assertEqual(response.status_code, 403)

    def test_authenticated_users_can_read_current_user_agreements(self) -> None:
        create_response = self.client.post(
            "/api/config/user-agreements",
            headers=self._headers("admin-1@rrlms.local", "Admin One"),
            json={
                "agreement_type": "TERMS_OF_SERVICE",
                "title": "Security Agreement",
                "content": "Read and acknowledge this agreement.",
                "version": "2026.03",
                "effective_from": date.today().isoformat(),
                "requires_acceptance": True,
            },
        )
        self.assertEqual(create_response.status_code, 200)

        agreements_response = self.client.get(
            "/api/me/agreements",
            headers=self._headers("analyst-1@rrlms.local", "Analyst One"),
        )
        self.assertEqual(agreements_response.status_code, 200)
        payload = agreements_response.json()
        self.assertEqual(len(payload), 1)
        self.assertEqual(payload[0]["title"], "Security Agreement")
        self.assertTrue(payload[0]["isPendingAcceptance"])
        self.assertIsNone(payload[0]["acceptedAt"])

    def test_submission_creation_rejects_unsafe_artifact_url(self) -> None:
        report_id = self._first_report_id()
        today = date.today().isoformat()
        response = self.client.post(
            f"/api/catalog/{report_id}/submissions",
            headers=self._headers("analyst-1@rrlms.local", "Analyst One"),
            json={
                "period_start": today,
                "period_end": today,
                "report_format": "CSV",
                "comments": "Testing unsafe URL validation.",
                "artifact_url": "javascript:alert(1)",
                "artifact_name": "Unsafe Artifact",
            },
        )
        self.assertEqual(response.status_code, 400)

    def test_email_template_save_rejects_unsafe_logo_url(self) -> None:
        response = self.client.post(
            "/api/email-templates",
            headers=self._headers("admin-1@rrlms.local", "Admin One"),
            json={
                "name": "Unsafe Template",
                "subject": "Approval Required",
                "logoUrl": "javascript:alert(1)",
                "blocks": [],
            },
        )
        self.assertEqual(response.status_code, 400)

    def test_export_download_is_owner_or_admin_only(self) -> None:
        create_response = self.client.post(
            "/api/analytics/exports",
            headers=self._headers("manager-1@rrlms.local", "Manager One"),
            json={
                "report_type": "operational",
                "format": "csv",
            },
        )
        self.assertEqual(create_response.status_code, 200)
        export_job_id = str(create_response.json()["job"]["id"])

        owner_download = self.client.get(
            f"/api/analytics/exports/{export_job_id}/download",
            headers=self._headers("manager-1@rrlms.local", "Manager One"),
        )
        self.assertEqual(owner_download.status_code, 200)

        other_manager_download = self.client.get(
            f"/api/analytics/exports/{export_job_id}/download",
            headers=self._headers("manager-2@rrlms.local", "Manager Two"),
        )
        self.assertEqual(other_manager_download.status_code, 403)

        admin_download = self.client.get(
            f"/api/analytics/exports/{export_job_id}/download",
            headers=self._headers("admin-1@rrlms.local", "Admin One"),
        )
        self.assertEqual(admin_download.status_code, 200)

    def test_submission_list_response_does_not_echo_auth_headers_or_tokens(self) -> None:
        response = self.client.get(
            "/api/submissions",
            headers=self._headers("analyst-1@rrlms.local", "Analyst One"),
        )
        self.assertEqual(response.status_code, 200)
        payload_text = json.dumps(response.json())
        self.assertNotIn("x-forwarded-access-token", payload_text)
        self.assertNotIn("token-analyst-1@rrlms.local", payload_text)
        self.assertNotIn("authorization", payload_text.lower())

    def test_analytics_export_format_is_restricted(self) -> None:
        response = self.client.post(
            "/api/analytics/exports",
            headers=self._headers("manager-1@rrlms.local", "Manager One"),
            json={
                "report_type": "operational",
                "format": "html",
            },
        )
        self.assertEqual(response.status_code, 422)

    def test_tabular_exports_neutralize_formula_prefixes(self) -> None:
        export_file = build_tabular_export(
            file_stem="security-test",
            title="Security Test",
            headers=["Value"],
            rows=[
                ["=SUM(1,1)"],
                ["+cmd"],
                ["-10"],
                ["@hidden"],
            ],
            export_format="csv",
        )
        content = export_file.content.decode("utf-8")
        self.assertIn("'=SUM(1,1)", content)
        self.assertIn("'+cmd", content)
        self.assertIn("'-10", content)
        self.assertIn("'@hidden", content)


if __name__ == "__main__":
    unittest.main()
