"""
Breadcrumbs: scripts > test databricks connection
Purpose: Perform a read-only Databricks workspace and optional SQL connectivity smoke check for this repo.
Public contract: Run this script from the repo root to verify Databricks auth and SQL settings without mutating data.
"""
from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from backend.app.config import get_settings
from backend.app.lib.databricks_runtime import resolve_app_databricks_credentials
from backend.app.lib.databricks_sql_gateway import (
    DatabricksSqlConnectionSpec,
    create_databricks_sql_connection,
)
from scripts.databricks_auth_support import (
    detect_profile_for_host,
    normalize_host,
    read_app_yaml_env_value,
    resolve_sql_http_path,
    resolve_profile_host,
    resolve_workspace_client,
    row_to_dict,
    sql_access_token_for_profile,
    workspace_auth_via_cli,
)

# Section: Databricks smoke-check support


def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Verify Databricks workspace auth and optional SQL connectivity for the RRLMS repo.",
    )
    parser.add_argument(
        "--host",
        help="Workspace host override. Defaults to the resolved RRLMS/DATABRICKS host environment.",
    )
    parser.add_argument(
        "--profile",
        help="Databricks CLI profile name for unified auth workspace checks.",
    )
    parser.add_argument(
        "--warehouse-id",
        help="SQL warehouse ID override used to derive /sql/1.0/warehouses/<id>.",
    )
    parser.add_argument(
        "--http-path",
        help="Explicit Databricks SQL HTTP path override.",
    )
    parser.add_argument(
        "--require-sql",
        action="store_true",
        help="Exit non-zero when SQL settings are missing instead of skipping the SQL probe.",
    )
    return parser


def _resolve_sql_spec(
    *,
    host: str | None,
    profile: str | None,
    http_path: str | None,
    settings,
) -> DatabricksSqlConnectionSpec | None:
    if not http_path:
        return None

    try:
        credentials = resolve_app_databricks_credentials(settings)
    except RuntimeError:
        fallback_token = sql_access_token_for_profile(host=host, profile=profile)
        fallback_host = normalize_host(host) or resolve_profile_host(profile)
        if not fallback_token or not fallback_host:
            return None
        return DatabricksSqlConnectionSpec(host=fallback_host, http_path=http_path, access_token=fallback_token)

    return DatabricksSqlConnectionSpec(
        host=host or credentials.host,
        http_path=http_path,
        access_token=credentials.token,
        client_id=credentials.client_id,
        client_secret=credentials.client_secret,
    )


def main() -> int:
    parser = _build_parser()
    args = parser.parse_args()
    settings = get_settings()
    resolved_host = args.host or settings.databricks_host or os.getenv("DATABRICKS_HOST") or read_app_yaml_env_value("RRLMS_DATABRICKS_HOST")

    print("RRLMS Databricks connection check")
    print(f"  host: {resolved_host or '<resolved by unified auth>'}")

    try:
        use_sdk_auth = bool(settings.databricks_token) or bool(
            settings.databricks_client_id and settings.databricks_client_secret
        )
        if use_sdk_auth:
            workspace_client, resolved_profile = resolve_workspace_client(
                host=resolved_host,
                profile=args.profile,
                settings=settings,
            )
            current_user = workspace_client.current_user.me()
            current_user_name = (
                getattr(current_user, "user_name", None)
                or getattr(current_user, "display_name", None)
                or "authenticated user"
            )
        else:
            resolved_profile = args.profile or os.getenv("DATABRICKS_CONFIG_PROFILE") or detect_profile_for_host(resolved_host)
            current_user_name, _ = workspace_auth_via_cli(
                host=resolved_host,
                profile=resolved_profile,
            )
        if resolved_profile:
            print(f"  profile: {resolved_profile}")
        print(f"Workspace auth: OK ({current_user_name or 'authenticated user'})")
    except Exception as error:  # pragma: no cover - depends on local auth state
        print(f"Workspace auth: FAILED ({error})")
        return 1

    http_path = resolve_sql_http_path(
        explicit_http_path=args.http_path,
        explicit_warehouse_id=args.warehouse_id,
        settings=settings,
    )
    sql_spec = _resolve_sql_spec(host=resolved_host, profile=resolved_profile, http_path=http_path, settings=settings)
    if sql_spec is None:
        message = "SQL check: skipped (set RRLMS_SQL_WAREHOUSE_ID or RRLMS_DATABRICKS_HTTP_PATH plus Databricks app credentials or a valid local CLI profile)"
        print(message)
        return 1 if args.require_sql else 0

    connection = None
    cursor = None
    try:
        connection = create_databricks_sql_connection(sql_spec)
        cursor = connection.cursor()
        cursor.execute(
            (
                "SELECT current_catalog() AS current_catalog, "
                "current_schema() AS current_schema, "
                "? AS probe_value"
            ),
            ["rrlms-databricks-check"],
        )
        result = row_to_dict(cursor.fetchone())
        print(
            "SQL auth: OK "
            f"(catalog={result.get('current_catalog')}, schema={result.get('current_schema')})"
        )
        return 0
    except Exception as error:  # pragma: no cover - depends on local auth state
        print(f"SQL auth: FAILED ({error})")
        return 1
    finally:
        if cursor is not None:
            cursor.close()
        if connection is not None:
            connection.close()


if __name__ == "__main__":
    sys.exit(main())
