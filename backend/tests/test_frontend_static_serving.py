"""
Breadcrumbs: backend > tests > frontend static serving
Purpose: Verify the backend serves built public files directly while still falling back to the SPA shell for app routes.
Public contract: Covers the static-file behavior used by Help Center narration assets and other built frontend resources outside `/assets`.
"""
from __future__ import annotations

from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
import json

from fastapi.testclient import TestClient

from backend.app.config import Settings
from backend.app.main import create_application


def _build_settings(temp_dir: Path) -> Settings:
    return Settings(
        app_name="RRLMS API",
        api_port=3001,
        data_backend="sqlite",
        sqlite_path=temp_dir / "rrlms-static-serving.db",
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
        enable_dev_seed=False,
        frontend_dist_dir=temp_dir,
        serve_frontend=True,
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


class FrontendStaticServingTests(TestCase):
    def test_help_demo_manifest_is_served_as_a_real_file_instead_of_spa_html(self) -> None:
        with TemporaryDirectory() as temp_dir_name:
            temp_dir = Path(temp_dir_name)
            (temp_dir / "index.html").write_text("<!doctype html><html><body>shell</body></html>", encoding="utf-8")
            manifest_path = temp_dir / "help-demo" / "audio" / "manifest.json"
            manifest_path.parent.mkdir(parents=True, exist_ok=True)
            manifest_path.write_text('{"version":1,"scenes":[]}', encoding="utf-8")

            with TestClient(create_application(_build_settings(temp_dir))) as client:
                response = client.get("/help-demo/audio/manifest.json")
                spa_response = client.get("/help")

            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.headers["content-type"], "application/json")
            self.assertEqual(response.json()["version"], 1)
            self.assertEqual(spa_response.status_code, 200)
            self.assertIn("shell", spa_response.text)
