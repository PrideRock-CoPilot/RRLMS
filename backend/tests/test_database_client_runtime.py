"""
Breadcrumbs: backend > tests > database client runtime
Purpose: Verify request-scoped SQL reuse and DB-auth mode selection in the shared repository client.
Public contract: Covers DatabaseClient request leasing and Databricks SQL auth-mode behavior.
"""
from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from unittest import TestCase
from unittest.mock import patch

from backend.app.config import Settings
from backend.app.lib.databricks_sql_gateway import DatabricksSqlGateway
from backend.app.repositories.base_client import DatabaseClient


# Section: test doubles

@dataclass
class _FakeConnection:
    identifier: str
    commit_count: int = 0
    rollback_count: int = 0
    closed: bool = False

    def commit(self) -> None:
        self.commit_count += 1

    def rollback(self) -> None:
        self.rollback_count += 1

    def close(self) -> None:
        self.closed = True


class _DatabricksNoTransactionConnection:
    def rollback(self) -> None:
        raise RuntimeError("Transactions are not supported on Databricks")


def _build_settings(*, sql_auth_mode: str) -> Settings:
    return Settings(
        app_name="RRLMS API",
        api_port=3001,
        data_backend="databricks",
        sqlite_path=Path("backend/data/test-runtime.db"),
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
        databricks_catalog="main",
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
        sql_auth_mode=sql_auth_mode,
        databricks_sql_gateway_max_active=32,
        databricks_sql_gateway_acquire_timeout_seconds=2,
    )


# Section: runtime client tests

class DatabaseClientRuntimeTests(TestCase):
    def test_request_scope_reuses_single_databricks_connection(self) -> None:
        settings = _build_settings(sql_auth_mode="user")
        client = DatabaseClient(settings)
        created_connections: list[_FakeConnection] = []
        client._databricks_gateway = DatabricksSqlGateway(
            idle_ttl_seconds=300,
            max_idle_per_key=8,
            max_active_connections=32,
            acquire_timeout_seconds=2,
            connection_factory=lambda spec: created_connections.append(
                _FakeConnection(f"conn-{len(created_connections) + 1}")
            )
            or created_connections[-1],
        )

        with patch("backend.app.repositories.base_client.ensure_supported_databricks_connector"):
            scope_handle = client.start_request_scope()
            try:
                with client.connect(user_token="forwarded-token") as first_connection:
                    pass
                with client.connect(user_token="forwarded-token") as second_connection:
                    pass
            finally:
                scope_summary = client.finish_request_scope(scope_handle)

        self.assertIs(first_connection, second_connection)
        self.assertEqual(scope_summary["db_borrows"], 2)
        snapshot = client.runtime_metrics_snapshot()
        self.assertEqual(snapshot["created_total"], 1)
        self.assertEqual(snapshot["active"], 0)
        self.assertEqual(snapshot["idle"], 1)

    def test_app_sql_auth_mode_ignores_forwarded_user_token_for_sql(self) -> None:
        client = DatabaseClient(_build_settings(sql_auth_mode="app"))
        spec = client._databricks_connection_spec("forwarded-user-token")
        self.assertEqual(spec.access_token, "app-token")

    def test_request_scope_cannot_switch_sql_auth_identity_mid_request(self) -> None:
        settings = _build_settings(sql_auth_mode="user")
        client = DatabaseClient(settings)
        client._databricks_gateway = DatabricksSqlGateway(
            idle_ttl_seconds=300,
            max_idle_per_key=8,
            max_active_connections=32,
            acquire_timeout_seconds=2,
            connection_factory=lambda spec: _FakeConnection("conn-1"),
        )

        with patch("backend.app.repositories.base_client.ensure_supported_databricks_connector"):
            scope_handle = client.start_request_scope()
            try:
                with client.connect(user_token="token-a"):
                    pass
                with self.assertRaisesRegex(RuntimeError, "cannot switch auth identities"):
                    with client.connect(user_token="token-b"):
                        pass
            finally:
                client.finish_request_scope(scope_handle)

    def test_rollback_helper_ignores_databricks_no_transaction_error(self) -> None:
        DatabaseClient._rollback_if_supported(_DatabricksNoTransactionConnection())
