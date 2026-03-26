"""
Breadcrumbs: backend > tests > runtime metrics api
Purpose: Verify runtime diagnostics stay admin-only and SQL gateway saturation maps to a retryable API response.
Public contract: Covers the admin runtime-metrics endpoint and 503 saturation behavior for protected API routes.
"""
from __future__ import annotations

from contextlib import contextmanager
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch

from fastapi.testclient import TestClient

from backend.app.config import Settings
from backend.app.lib.databricks_sql_gateway import DatabricksSqlGatewaySaturationError
from backend.app.main import create_application
from backend.app.ops.runtime_bootstrap import bootstrap_runtime
from backend.app.repositories.rrlms_repository import RrlmsRepository


def _wildcard_scope(principal: str, role: str) -> dict[str, str]:
    return {
        "principal": principal,
        "role": role,
        "lob": "*",
        "state": "*",
        "submission_state": "*",
    }


def _build_settings(temp_dir: Path) -> Settings:
    return Settings(
        app_name="RRLMS API",
        api_port=3201,
        data_backend="sqlite",
        sqlite_path=temp_dir / "rrlms-runtime-metrics.db",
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
        genie_space_id=None,
        databricks_catalog="main",
        databricks_schema="rrlms",
        table_prefix="RRLMS_",
        table_format="delta",
        enable_lakebase=False,
        cors_origin="http://testserver",
        enable_dev_seed=True,
        frontend_dist_dir=temp_dir,
        serve_frontend=False,
        use_databricks_user_auth=True,
        local_dev_auth_mode="disabled",
        local_dev_user_name="Local User",
        local_dev_user_email="local@rrlms.local",
        local_dev_user_token="local-token",
        role_scopes_json=json.dumps(
            [
                _wildcard_scope("admin-1@rrlms.local", "ADMIN"),
                _wildcard_scope("manager-1@rrlms.local", "MANAGER"),
                _wildcard_scope("analyst-1@rrlms.local", "ANALYST"),
            ]
        ),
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


class RuntimeMetricsApiTests(TestCase):
    def setUp(self) -> None:
        self._temp_dir = TemporaryDirectory()
        self.settings = _build_settings(Path(self._temp_dir.name))
        repository = RrlmsRepository(self.settings)
        try:
            bootstrap_runtime(repository)
        finally:
            repository.close()
        self.app = create_application(self.settings)
        self.client = TestClient(self.app)
        self.client.__enter__()

    def tearDown(self) -> None:
        self.client.__exit__(None, None, None)
        self._temp_dir.cleanup()

    @staticmethod
    def _headers(email: str, display_name: str) -> dict[str, str]:
        return {
            "x-forwarded-access-token": f"token-{email}",
            "x-forwarded-email": email,
            "x-forwarded-preferred-username": display_name,
        }

    def test_admin_runtime_metrics_endpoint_returns_request_and_gateway_snapshots(self) -> None:
        dashboard_response = self.client.get(
            "/api/dashboard",
            headers=self._headers("analyst-1@rrlms.local", "Analyst One"),
        )
        self.assertEqual(dashboard_response.status_code, 200)

        metrics_response = self.client.get(
            "/api/config/runtime-metrics",
            headers=self._headers("admin-1@rrlms.local", "Admin One"),
        )
        self.assertEqual(metrics_response.status_code, 200)
        payload = metrics_response.json()
        self.assertIn("requests", payload)
        self.assertIn("sql_gateway", payload)
        route_keys = payload["requests"]["routes"].keys()
        self.assertTrue(any("dashboard" in route_key for route_key in route_keys))

    def test_saturated_sql_gateway_maps_to_retryable_503(self) -> None:
        @contextmanager
        def saturated_connect(*args, **kwargs):
            raise DatabricksSqlGatewaySaturationError("saturated")
            yield

        with patch.object(self.app.state.service.repository.db, "connect", saturated_connect):
            response = self.client.get(
                "/api/dashboard",
                headers=self._headers("analyst-1@rrlms.local", "Analyst One"),
            )

        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.headers.get("retry-after"), "1")
