"""
Breadcrumbs: backend > tests > runtime bootstrap
Purpose: Verify backend startup remains read-only while explicit ops bootstrap handles schema and local seed setup.
Public contract: Covers production-safe app startup and the explicit bootstrap_runtime operational path.
"""
from __future__ import annotations

from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
import json

from fastapi.testclient import TestClient

from backend.app.config import Settings
from backend.app.main import create_application
from backend.app.ops.runtime_bootstrap import bootstrap_runtime
from backend.app.repositories.rrlms_repository import RrlmsRepository
from backend.app.sql import table_names as tables


def _build_settings(temp_dir: Path, *, enable_dev_seed: bool) -> Settings:
    return Settings(
        app_name="RRLMS API",
        api_port=3001,
        data_backend="sqlite",
        sqlite_path=temp_dir / "rrlms-runtime-bootstrap.db",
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
        enable_dev_seed=enable_dev_seed,
        frontend_dist_dir=temp_dir,
        serve_frontend=False,
        use_databricks_user_auth=True,
        local_dev_auth_mode="fake-user",
        local_dev_user_name="Admin User",
        local_dev_user_email="admin-1@rrlms.local",
        local_dev_user_token="local-token",
        role_scopes_json=json.dumps([]),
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


class RuntimeBootstrapTests(TestCase):
    def test_application_startup_does_not_bootstrap_database(self) -> None:
        with TemporaryDirectory() as temp_dir_name:
            settings = _build_settings(Path(temp_dir_name), enable_dev_seed=True)

            with TestClient(create_application(settings)):
                self.assertFalse(settings.sqlite_path.exists())

    def test_health_reports_runtime_not_ready_before_explicit_bootstrap(self) -> None:
        with TemporaryDirectory() as temp_dir_name:
            settings = _build_settings(Path(temp_dir_name), enable_dev_seed=False)

            with TestClient(create_application(settings)) as client:
                response = client.get("/api/health")

            self.assertEqual(response.status_code, 503)
            payload = response.json()
            self.assertFalse(payload["ready"])
            self.assertEqual(payload["failure_code"], "database_unavailable")
            self.assertFalse(settings.sqlite_path.exists())

    def test_api_routes_fail_closed_until_runtime_is_bootstrapped(self) -> None:
        with TemporaryDirectory() as temp_dir_name:
            settings = _build_settings(Path(temp_dir_name), enable_dev_seed=False)

            with TestClient(create_application(settings)) as client:
                response = client.get("/api/me/access")

            self.assertEqual(response.status_code, 503)
            self.assertIn("runtime bootstrap", response.json()["detail"].lower())

    def test_explicit_bootstrap_runtime_creates_schema_and_seed_data(self) -> None:
        with TemporaryDirectory() as temp_dir_name:
            settings = _build_settings(Path(temp_dir_name), enable_dev_seed=True)
            repository = RrlmsRepository(settings)
            try:
                seeded = bootstrap_runtime(repository)
                users = repository._fetch_one_sql(
                    "shared/select_count.sql",
                    table=repository.qualify(tables.USERS),
                )
                groups = repository._fetch_one_sql(
                    "shared/select_count.sql",
                    table=repository.qualify(tables.SUBMISSION_APPROVAL_GROUPS),
                )
            finally:
                repository.close()

            self.assertTrue(seeded)
            self.assertTrue(settings.sqlite_path.exists())
            self.assertIsNotNone(users)
            self.assertGreater(int(users["total"]), 0)
            self.assertIsNotNone(groups)
            self.assertGreater(int(groups["total"]), 0)

    def test_health_recovers_after_explicit_bootstrap(self) -> None:
        with TemporaryDirectory() as temp_dir_name:
            settings = _build_settings(Path(temp_dir_name), enable_dev_seed=False)
            repository = RrlmsRepository(settings)
            try:
                bootstrap_runtime(repository)
            finally:
                repository.close()

            with TestClient(create_application(settings)) as client:
                response = client.get("/api/health")

            self.assertEqual(response.status_code, 200)
            payload = response.json()
            self.assertTrue(payload["ready"])
            self.assertEqual(payload["status"], "ok")
