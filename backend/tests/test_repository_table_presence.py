"""
Breadcrumbs: backend > tests > repository table presence
Purpose: Verify readiness table discovery handles Databricks Unity Catalog casing predictably.
Public contract: Covers case-insensitive Databricks metadata lookup for startup readiness checks.
"""
from __future__ import annotations

from pathlib import Path
from unittest import TestCase

from backend.app.config import Settings
from backend.app.repositories.rrlms_repository import RrlmsRepository
from backend.app.sql import table_names as tables


class _FakeDatabricksDb:
    def fetch_all(self, statement: str, params):
        self.statement = statement
        self.params = params
        return [
            {"table_name": "rrlms_users"},
            {"table_name": "rrlms_role_assignments"},
        ]


def _build_databricks_settings() -> Settings:
    return Settings(
        app_name="RRLMS API",
        api_port=3001,
        data_backend="databricks",
        sqlite_path=Path("backend/data/test-readiness.db"),
        databricks_use_resource_bindings=False,
        databricks_host="https://workspace.example.databricks.com",
        databricks_client_id=None,
        databricks_client_secret=None,
        databricks_token="token",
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
        local_dev_auth_mode="fake-user",
        local_dev_user_name="Admin User",
        local_dev_user_email="admin-1@rrlms.local",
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
        sql_auth_mode="app",
        databricks_sql_gateway_max_active=32,
        databricks_sql_gateway_acquire_timeout_seconds=2,
    )


class RepositoryTablePresenceTests(TestCase):
    def test_databricks_table_presence_is_case_insensitive(self) -> None:
        repository = RrlmsRepository(_build_databricks_settings())
        repository.db = _FakeDatabricksDb()

        missing_tables = repository.list_missing_tables(
            [tables.USERS, tables.ROLE_ASSIGNMENTS, tables.USER_AGREEMENTS]
        )

        self.assertEqual(missing_tables, [tables.USER_AGREEMENTS])
        self.assertIn("lower(table_name)", repository.db.statement.lower())
        self.assertEqual(
            repository.db.params,
            ["workspace", "rrlms", "rrlms_users", "rrlms_role_assignments", "rrlms_user_agreements"],
        )
