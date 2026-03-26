"""
Breadcrumbs: backend > tests > auth identity
Purpose: Verify Databricks request identity extraction for app-auth SQL deployments and local deny-by-default behavior.
Public contract: Covers forwarded-header authentication rules used by the authorization layer.
"""
from __future__ import annotations

from pathlib import Path
from unittest import TestCase

from starlette.requests import Request

from backend.app.config import Settings
from backend.app.lib.auth_identity import AUTH_MODE_ANONYMOUS, AUTH_MODE_USER, extract_request_identity


def _build_settings(*, data_backend: str, sql_auth_mode: str) -> Settings:
    return Settings(
        app_name="RRLMS API",
        api_port=3001,
        data_backend=data_backend,
        sqlite_path=Path("backend/data/test-auth-identity.db"),
        databricks_use_resource_bindings=False,
        databricks_host="https://workspace.example.databricks.com",
        databricks_client_id=None,
        databricks_client_secret=None,
        databricks_token="app-token",
        databricks_http_path="/sql/1.0/warehouses/warehouse-123",
        databricks_sql_warehouse_id="warehouse-123",
        databricks_sql_gateway_idle_ttl_seconds=300,
        databricks_sql_gateway_max_idle_per_key=8,
        authorization_cache_ttl_seconds=60,
        identity_cache_ttl_seconds=300,
        genie_space_id=None,
        databricks_catalog="workspace",
        databricks_schema="rrlms",
        table_prefix="RRLMS_",
        table_format="delta",
        enable_lakebase=False,
        cors_origin="http://localhost:5173",
        enable_dev_seed=False,
        frontend_dist_dir=Path("dist"),
        serve_frontend=False,
        use_databricks_user_auth=True,
        local_dev_auth_mode="disabled",
        local_dev_user_name="Local User",
        local_dev_user_email="local@rrlms.local",
        local_dev_user_token="local-token",
        role_scopes_json=None,
        system_actor_name="RRLMS System",
        system_actor_email="system@rrlms.local",
        system_actor_role="ADMIN",
        default_user_role="REQUESTER",
        app_base_url="http://localhost:3001",
        notification_sink="disabled",
        notification_smtp_host=None,
        notification_smtp_port=25,
        notification_smtp_username=None,
        notification_smtp_password=None,
        notification_sender_email=None,
        notification_sender_name="RRLMS",
        notification_smtp_use_tls=True,
        sql_auth_mode=sql_auth_mode,
        databricks_sql_gateway_max_active=32,
        databricks_sql_gateway_acquire_timeout_seconds=2,
    )


def _request_with_headers(headers: dict[str, str]) -> Request:
    return Request(
        {
            "type": "http",
            "headers": [
                (header_name.encode("utf-8"), header_value.encode("utf-8"))
                for header_name, header_value in headers.items()
            ],
        }
    )


class AuthIdentityTests(TestCase):
    def test_databricks_app_sql_mode_accepts_forwarded_identity_without_user_token(self) -> None:
        request = _request_with_headers(
            {
                "x-forwarded-email": "pliekhus@outlook.com",
                "x-forwarded-preferred-username": "Pat Liekhus",
            }
        )

        identity = extract_request_identity(
            request,
            _build_settings(data_backend="databricks", sql_auth_mode="app"),
        )

        self.assertEqual(identity.auth_mode, AUTH_MODE_USER)
        self.assertEqual(identity.actor_email, "pliekhus@outlook.com")
        self.assertIsNone(identity.user_token)

    def test_databricks_user_sql_mode_requires_forwarded_user_token(self) -> None:
        request = _request_with_headers(
            {
                "x-forwarded-email": "pliekhus@outlook.com",
                "x-forwarded-preferred-username": "Pat Liekhus",
            }
        )

        identity = extract_request_identity(
            request,
            _build_settings(data_backend="databricks", sql_auth_mode="user"),
        )

        self.assertEqual(identity.auth_mode, AUTH_MODE_ANONYMOUS)
        self.assertIsNone(identity.user_token)

    def test_sqlite_request_without_forwarded_token_stays_anonymous(self) -> None:
        request = _request_with_headers(
            {
                "x-forwarded-email": "pliekhus@outlook.com",
                "x-forwarded-preferred-username": "Pat Liekhus",
            }
        )

        identity = extract_request_identity(
            request,
            _build_settings(data_backend="sqlite", sql_auth_mode="app"),
        )

        self.assertEqual(identity.auth_mode, AUTH_MODE_ANONYMOUS)
        self.assertEqual(identity.actor_email, "pliekhus@outlook.com")
