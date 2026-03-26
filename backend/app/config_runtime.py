# Breadcrumbs: backend > app > config_runtime
# Purpose: Resolve backend settings from environment variables without bloating the public config module.
# Public contract: Exports build_settings and the helper resolution functions used by backend configuration.

from __future__ import annotations

import os
from pathlib import Path

from .config_models import Settings


# Section: environment helpers

def _flag(name: str, default: bool = False) -> bool:
    value = os.getenv(name)
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def _setting(name: str, default: str | None = None) -> str | None:
    value = os.getenv(name, default)
    if value is None:
        return None
    cleaned = value.strip()
    return cleaned or None


def _sql_auth_mode() -> str:
    mode = (os.getenv("RRLMS_SQL_AUTH_MODE", "user") or "user").strip().lower()
    if mode not in {"app", "user"}:
        raise RuntimeError("RRLMS_SQL_AUTH_MODE must be either 'app' or 'user'.")
    return mode


def _resolve_databricks_setting(
    *,
    use_resource_bindings: bool,
    direct_name: str,
    env_name_setting: str,
    default_env_name: str | None = None,
) -> str | None:
    if use_resource_bindings:
        return _setting(direct_name)
    source_env_name = _setting(env_name_setting, default_env_name)
    if source_env_name is None:
        return None
    return _setting(source_env_name)


def _resolve_databricks_http_path(
    explicit_http_path: str | None,
    sql_warehouse_id: str | None,
) -> str | None:
    if explicit_http_path:
        return explicit_http_path
    if sql_warehouse_id:
        return f"/sql/1.0/warehouses/{sql_warehouse_id}"
    return None


# Section: settings assembly

def build_settings(repo_root: Path) -> Settings:
    data_backend = (os.getenv("RRLMS_DATA_BACKEND", "sqlite") or "sqlite").strip().lower()
    sql_auth_mode = _sql_auth_mode()
    databricks_use_resource_bindings = _flag(
        "RRLMS_USE_DATABRICKS_RESOURCE_BINDINGS",
        False,
    )
    databricks_sql_warehouse_id = _setting("RRLMS_SQL_WAREHOUSE_ID")
    default_max_idle_per_key = "8" if sql_auth_mode == "app" else "1"
    return Settings(
        app_name=os.getenv("RRLMS_APP_NAME", "RRLMS API"),
        api_port=int(os.getenv("DATABRICKS_APP_PORT", os.getenv("PORT", os.getenv("RRLMS_API_PORT", "3001")))),
        data_backend=data_backend,
        sqlite_path=Path(os.getenv("RRLMS_SQLITE_PATH", str(repo_root / "backend" / "data" / "rrlms.db"))),
        databricks_use_resource_bindings=databricks_use_resource_bindings,
        databricks_host=_resolve_databricks_setting(
            use_resource_bindings=databricks_use_resource_bindings,
            direct_name="RRLMS_DATABRICKS_HOST",
            env_name_setting="RRLMS_DATABRICKS_HOST_ENV",
            default_env_name="DATABRICKS_HOST",
        ),
        databricks_client_id=_resolve_databricks_setting(
            use_resource_bindings=databricks_use_resource_bindings,
            direct_name="RRLMS_DATABRICKS_CLIENT_ID",
            env_name_setting="RRLMS_DATABRICKS_CLIENT_ID_ENV",
            default_env_name="DATABRICKS_CLIENT_ID",
        ),
        databricks_client_secret=_resolve_databricks_setting(
            use_resource_bindings=databricks_use_resource_bindings,
            direct_name="RRLMS_DATABRICKS_CLIENT_SECRET",
            env_name_setting="RRLMS_DATABRICKS_CLIENT_SECRET_ENV",
            default_env_name="DATABRICKS_CLIENT_SECRET",
        ),
        databricks_token=_resolve_databricks_setting(
            use_resource_bindings=databricks_use_resource_bindings,
            direct_name="RRLMS_DATABRICKS_TOKEN",
            env_name_setting="RRLMS_DATABRICKS_TOKEN_ENV",
            default_env_name="DATABRICKS_TOKEN",
        ),
        databricks_http_path=_resolve_databricks_http_path(
            explicit_http_path=_setting("RRLMS_DATABRICKS_HTTP_PATH"),
            sql_warehouse_id=databricks_sql_warehouse_id,
        ),
        databricks_sql_warehouse_id=databricks_sql_warehouse_id,
        sql_auth_mode=sql_auth_mode,
        databricks_sql_gateway_idle_ttl_seconds=int(os.getenv("RRLMS_SQL_GATEWAY_IDLE_TTL_SECONDS", "300")),
        databricks_sql_gateway_max_idle_per_key=int(
            os.getenv("RRLMS_SQL_GATEWAY_MAX_IDLE_PER_KEY", default_max_idle_per_key)
        ),
        databricks_sql_gateway_max_active=int(os.getenv("RRLMS_SQL_GATEWAY_MAX_ACTIVE", "32")),
        databricks_sql_gateway_acquire_timeout_seconds=int(
            os.getenv("RRLMS_SQL_GATEWAY_ACQUIRE_TIMEOUT_SECONDS", "2")
        ),
        slow_request_threshold_ms=int(os.getenv("RRLMS_SLOW_REQUEST_THRESHOLD_MS", "1000")),
        slow_sql_threshold_ms=int(os.getenv("RRLMS_SLOW_SQL_THRESHOLD_MS", "250")),
        slow_sql_gateway_wait_threshold_ms=int(
            os.getenv("RRLMS_SLOW_SQL_GATEWAY_WAIT_THRESHOLD_MS", "250")
        ),
        authorization_cache_ttl_seconds=int(os.getenv("RRLMS_AUTHORIZATION_CACHE_TTL_SECONDS", "60")),
        identity_cache_ttl_seconds=int(os.getenv("RRLMS_IDENTITY_CACHE_TTL_SECONDS", "300")),
        config_cache_ttl_seconds=int(os.getenv("RRLMS_CONFIG_CACHE_TTL_SECONDS", "120")),
        genie_space_id=_setting("RRLMS_GENIE_SPACE_ID") or _setting("GENIE_SPACE_ID"),
        databricks_catalog=os.getenv("RRLMS_CATALOG", "main"),
        databricks_schema=os.getenv("RRLMS_SCHEMA", "rrlms"),
        table_prefix=os.getenv("RRLMS_TABLE_PREFIX", "RRLMS_"),
        table_format=os.getenv("RRLMS_TABLE_FORMAT", "delta").strip().lower(),
        enable_lakebase=_flag("RRLMS_ENABLE_LAKEBASE", False),
        cors_origin=os.getenv("RRLMS_CORS_ORIGIN", "http://localhost:5173"),
        enable_dev_seed=_flag("RRLMS_ENABLE_DEV_SEED", False),
        frontend_dist_dir=Path(os.getenv("RRLMS_FRONTEND_DIST_DIR", str(repo_root / "dist"))),
        serve_frontend=_flag("RRLMS_SERVE_FRONTEND", True),
        use_databricks_user_auth=_flag("RRLMS_USE_DATABRICKS_USER_AUTH", True),
        local_dev_auth_mode=os.getenv("RRLMS_LOCAL_DEV_AUTH_MODE", "fake-user").strip().lower(),
        local_dev_user_name=os.getenv("RRLMS_LOCAL_DEV_USER_NAME", "Admin User"),
        local_dev_user_email=os.getenv("RRLMS_LOCAL_DEV_USER_EMAIL", "admin-1@rrlms.local"),
        local_dev_user_token=os.getenv("RRLMS_LOCAL_DEV_USER_TOKEN", "local-dev-admin-token"),
        role_scopes_json=os.getenv("RRLMS_ROLE_SCOPES"),
        system_actor_name=os.getenv(
            "RRLMS_SYSTEM_ACTOR_NAME",
            os.getenv("RRLMS_DEFAULT_ACTOR_NAME", "Databricks App"),
        ),
        system_actor_email=os.getenv(
            "RRLMS_SYSTEM_ACTOR_EMAIL",
            os.getenv("RRLMS_DEFAULT_ACTOR_EMAIL", "app@rrlms.local"),
        ),
        system_actor_role=os.getenv(
            "RRLMS_SYSTEM_ACTOR_ROLE",
            os.getenv("RRLMS_DEFAULT_ACTOR_ROLE", "ADMIN"),
        ),
        default_user_role=os.getenv("RRLMS_DEFAULT_USER_ROLE", "REQUESTER"),
        app_base_url=os.getenv("RRLMS_APP_BASE_URL", "http://localhost:3001"),
        notification_sink=os.getenv("RRLMS_NOTIFICATION_SINK", "log").strip().lower(),
        notification_smtp_host=_setting("RRLMS_NOTIFICATION_SMTP_HOST"),
        notification_smtp_port=int(os.getenv("RRLMS_NOTIFICATION_SMTP_PORT", "587")),
        notification_smtp_username=_setting("RRLMS_NOTIFICATION_SMTP_USERNAME"),
        notification_smtp_password=_setting("RRLMS_NOTIFICATION_SMTP_PASSWORD"),
        notification_sender_email=_setting("RRLMS_NOTIFICATION_SENDER_EMAIL"),
        notification_sender_name=os.getenv("RRLMS_NOTIFICATION_SENDER_NAME", "RRLMS"),
        notification_smtp_use_tls=_flag("RRLMS_NOTIFICATION_SMTP_USE_TLS", True),
    )
