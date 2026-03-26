"""
Breadcrumbs: backend > tests > databricks runtime config
Purpose: Verify Databricks environment resolution for app-level configuration and credentials.
Public contract: Covers runtime config behavior for resource bindings, app.yaml env indirection, and token auth.
"""
from __future__ import annotations

import os
from unittest import TestCase
from unittest.mock import patch

from backend.app.config import get_settings
from backend.app.lib.databricks_runtime import resolve_app_databricks_credentials


# Section: runtime configuration tests

class DatabricksRuntimeConfigTests(TestCase):
    def setUp(self) -> None:
        get_settings.cache_clear()

    def tearDown(self) -> None:
        get_settings.cache_clear()

    def test_app_yaml_mode_resolves_platform_env_names(self) -> None:
        with patch.dict(
            os.environ,
            {
                "RRLMS_USE_DATABRICKS_RESOURCE_BINDINGS": "false",
                "RRLMS_DATABRICKS_HOST_ENV": "DATABRICKS_HOST",
                "RRLMS_DATABRICKS_CLIENT_ID_ENV": "DATABRICKS_CLIENT_ID",
                "RRLMS_DATABRICKS_CLIENT_SECRET_ENV": "DATABRICKS_CLIENT_SECRET",
                "RRLMS_SQL_WAREHOUSE_ID": "warehouse-123",
                "DATABRICKS_HOST": "https://workspace.example.databricks.com",
                "DATABRICKS_CLIENT_ID": "client-id",
                "DATABRICKS_CLIENT_SECRET": "client-secret",
            },
            clear=False,
        ):
            settings = get_settings()

        self.assertFalse(settings.databricks_use_resource_bindings)
        self.assertEqual(settings.databricks_host, "https://workspace.example.databricks.com")
        self.assertEqual(settings.databricks_client_id, "client-id")
        self.assertEqual(settings.databricks_client_secret, "client-secret")
        self.assertEqual(settings.databricks_http_path, "/sql/1.0/warehouses/warehouse-123")

    def test_resource_binding_mode_prefers_direct_rrlms_values(self) -> None:
        with patch.dict(
            os.environ,
            {
                "RRLMS_USE_DATABRICKS_RESOURCE_BINDINGS": "true",
                "RRLMS_DATABRICKS_HOST": "https://bound-workspace.example.databricks.com",
                "RRLMS_DATABRICKS_CLIENT_ID": "bound-client-id",
                "RRLMS_DATABRICKS_CLIENT_SECRET": "bound-client-secret",
                "DATABRICKS_HOST": "https://ignored.example.databricks.com",
                "DATABRICKS_CLIENT_ID": "ignored-client-id",
                "DATABRICKS_CLIENT_SECRET": "ignored-client-secret",
            },
            clear=False,
        ):
            settings = get_settings()

        self.assertTrue(settings.databricks_use_resource_bindings)
        self.assertEqual(settings.databricks_host, "https://bound-workspace.example.databricks.com")
        self.assertEqual(settings.databricks_client_id, "bound-client-id")
        self.assertEqual(settings.databricks_client_secret, "bound-client-secret")

    def test_token_auth_is_supported_for_app_authorization(self) -> None:
        with patch.dict(
            os.environ,
            {
                "RRLMS_USE_DATABRICKS_RESOURCE_BINDINGS": "true",
                "RRLMS_DATABRICKS_HOST": "https://bound-workspace.example.databricks.com",
                "RRLMS_DATABRICKS_TOKEN": "bound-token",
            },
            clear=False,
        ):
            settings = get_settings()

        credentials = resolve_app_databricks_credentials(settings)
        self.assertEqual(credentials.host, "https://bound-workspace.example.databricks.com")
        self.assertEqual(credentials.token, "bound-token")
        self.assertIsNone(credentials.client_id)
        self.assertIsNone(credentials.client_secret)

    def test_app_sql_auth_mode_uses_perf_gateway_defaults(self) -> None:
        with patch.dict(
            os.environ,
            {
                "RRLMS_SQL_AUTH_MODE": "app",
            },
            clear=True,
        ):
            settings = get_settings()

        self.assertEqual(settings.sql_auth_mode, "app")
        self.assertEqual(settings.databricks_sql_gateway_max_idle_per_key, 8)
        self.assertEqual(settings.databricks_sql_gateway_max_active, 32)
        self.assertEqual(settings.databricks_sql_gateway_acquire_timeout_seconds, 2)
