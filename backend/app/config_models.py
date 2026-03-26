# Breadcrumbs: backend > app > config_models
# Purpose: Define the strongly typed settings model shared across backend configuration consumers.
# Public contract: Exports the Settings dataclass used throughout the backend.

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Settings:
    app_name: str
    api_port: int
    data_backend: str
    sqlite_path: Path
    databricks_use_resource_bindings: bool
    databricks_host: str | None
    databricks_client_id: str | None
    databricks_client_secret: str | None
    databricks_token: str | None
    databricks_http_path: str | None
    databricks_sql_warehouse_id: str | None
    databricks_sql_gateway_idle_ttl_seconds: int
    databricks_sql_gateway_max_idle_per_key: int
    authorization_cache_ttl_seconds: int
    identity_cache_ttl_seconds: int
    genie_space_id: str | None
    databricks_catalog: str
    databricks_schema: str
    table_prefix: str
    table_format: str
    enable_lakebase: bool
    cors_origin: str
    enable_dev_seed: bool
    frontend_dist_dir: Path
    serve_frontend: bool
    use_databricks_user_auth: bool
    local_dev_auth_mode: str
    local_dev_user_name: str
    local_dev_user_email: str
    local_dev_user_token: str
    role_scopes_json: str | None
    system_actor_name: str
    system_actor_email: str
    system_actor_role: str
    default_user_role: str
    app_base_url: str
    notification_sink: str
    notification_smtp_host: str | None
    notification_smtp_port: int
    notification_smtp_username: str | None
    notification_smtp_password: str | None
    notification_sender_email: str | None
    notification_sender_name: str
    notification_smtp_use_tls: bool
    sql_auth_mode: str = "user"
    databricks_sql_gateway_max_active: int = 32
    databricks_sql_gateway_acquire_timeout_seconds: int = 2
    config_cache_ttl_seconds: int = 120
    slow_request_threshold_ms: int = 1000
    slow_sql_threshold_ms: int = 250
    slow_sql_gateway_wait_threshold_ms: int = 250
