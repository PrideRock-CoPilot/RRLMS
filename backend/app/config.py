from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache
import os
from pathlib import Path


def _flag(name: str, default: bool = False) -> bool:
    value = os.getenv(name)
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


@dataclass(frozen=True)
class Settings:
    app_name: str
    api_port: int
    data_backend: str
    sqlite_path: Path
    databricks_host: str | None
    databricks_http_path: str | None
    databricks_sql_warehouse_id: str | None
    genie_space_id: str | None
    databricks_catalog: str
    databricks_schema: str
    table_prefix: str
    table_format: str
    enable_lakebase: bool
    cors_origin: str
    bootstrap_schema_on_startup: bool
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


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    repo_root = Path(__file__).resolve().parents[2]
    data_backend = os.getenv("RRLMS_DATA_BACKEND", "sqlite").strip().lower()
    bootstrap_schema_on_startup = _flag(
        "RRLMS_BOOTSTRAP_SCHEMA_ON_STARTUP",
        data_backend == "sqlite",
    )

    return Settings(
        app_name=os.getenv("RRLMS_APP_NAME", "RRLMS API"),
        api_port=int(
            os.getenv(
                "DATABRICKS_APP_PORT",
                os.getenv("PORT", os.getenv("RRLMS_API_PORT", "3001")),
            )
        ),
        data_backend=data_backend,
        sqlite_path=Path(
            os.getenv(
                "RRLMS_SQLITE_PATH",
                str(repo_root / "backend" / "data" / "rrlms.db"),
            )
        ),
        databricks_host=os.getenv("DATABRICKS_HOST"),
        databricks_http_path=os.getenv("RRLMS_DATABRICKS_HTTP_PATH"),
        databricks_sql_warehouse_id=os.getenv("RRLMS_SQL_WAREHOUSE_ID"),
        genie_space_id=(
            os.getenv("RRLMS_GENIE_SPACE_ID")
            or os.getenv("GENIE_SPACE_ID")
        ),
        databricks_catalog=os.getenv("RRLMS_CATALOG", "main"),
        databricks_schema=os.getenv("RRLMS_SCHEMA", "rrlms"),
        table_prefix=os.getenv("RRLMS_TABLE_PREFIX", "RRLMS_"),
        table_format=os.getenv("RRLMS_TABLE_FORMAT", "delta").strip().lower(),
        enable_lakebase=_flag("RRLMS_ENABLE_LAKEBASE", False),
        cors_origin=os.getenv("RRLMS_CORS_ORIGIN", "http://localhost:5173"),
        bootstrap_schema_on_startup=bootstrap_schema_on_startup,
        enable_dev_seed=_flag("RRLMS_ENABLE_DEV_SEED", False),
        frontend_dist_dir=Path(
            os.getenv("RRLMS_FRONTEND_DIST_DIR", str(repo_root / "dist"))
        ),
        serve_frontend=_flag("RRLMS_SERVE_FRONTEND", True),
        use_databricks_user_auth=_flag("RRLMS_USE_DATABRICKS_USER_AUTH", True),
        local_dev_auth_mode=os.getenv("RRLMS_LOCAL_DEV_AUTH_MODE", "fake-user").strip().lower(),
        local_dev_user_name=os.getenv("RRLMS_LOCAL_DEV_USER_NAME", "Admin User"),
        local_dev_user_email=os.getenv(
            "RRLMS_LOCAL_DEV_USER_EMAIL", "admin-1@rrlms.local"
        ),
        local_dev_user_token=os.getenv(
            "RRLMS_LOCAL_DEV_USER_TOKEN", "local-dev-admin-token"
        ),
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
    )
