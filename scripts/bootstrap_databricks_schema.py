"""
Breadcrumbs: scripts > bootstrap databricks schema
Purpose: Provision the Databricks SQL schema for RRLMS through the Databricks CLI-authenticated statements API.
Public contract: Run this script to apply backend/app/sql/ddl/create_all_tables.sql to the configured warehouse.
"""
from __future__ import annotations

import argparse
from configparser import ConfigParser
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from backend.app.sql.bootstrap import build_bootstrap_statements

DDL_PATH = REPO_ROOT / "backend" / "app" / "sql" / "ddl" / "create_all_tables.sql"
APP_YAML_PATH = REPO_ROOT / "app.yaml"


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Apply the checked-in RRLMS Databricks DDL through the SQL statements API.",
    )
    parser.add_argument("--profile", help="Databricks CLI profile to use.")
    parser.add_argument("--host", help="Workspace host override.")
    parser.add_argument("--warehouse-id", help="Databricks SQL warehouse ID override.")
    parser.add_argument("--catalog", help="Databricks catalog override.")
    parser.add_argument("--schema", help="Databricks schema override.")
    parser.add_argument(
        "--ddl-path",
        default=str(DDL_PATH),
        help="Path to the SQL DDL file to execute.",
    )
    return parser


def normalize_host(host: str | None) -> str | None:
    if host is None:
        return None
    return host.strip().rstrip("/")


def detect_profile_for_host(host: str | None) -> str | None:
    config_path = Path.home() / ".databrickscfg"
    if not config_path.exists():
        return None

    parser = ConfigParser(interpolation=None)
    parser.read(config_path)
    normalized_host = normalize_host(host)
    matches = [
        section
        for section in parser.sections()
        if normalize_host(parser.get(section, "host", fallback=None)) == normalized_host
    ]
    if len(matches) == 1:
        return matches[0]
    return None


def databricks_cli_path() -> str:
    cli_path = shutil.which("databricks")
    if cli_path:
        return cli_path

    if sys.platform == "win32":
        try:
            import winreg

            paths: list[str] = []
            for root, subkey in (
                (winreg.HKEY_LOCAL_MACHINE, r"SYSTEM\CurrentControlSet\Control\Session Manager\Environment"),
                (winreg.HKEY_CURRENT_USER, r"Environment"),
            ):
                with winreg.OpenKey(root, subkey) as key:
                    value, _ = winreg.QueryValueEx(key, "Path")
                    if value:
                        paths.append(str(value))
            paths.append(os.environ.get("PATH", ""))
            cli_path = shutil.which("databricks", path=os.pathsep.join(path for path in paths if path))
            if cli_path:
                return cli_path
        except Exception:
            pass

    raise RuntimeError("Databricks CLI was not found on PATH.")


def resolve_warehouse_id(args: argparse.Namespace) -> str:
    if args.warehouse_id:
        return args.warehouse_id.strip()

    yaml_value = read_app_yaml_env_value("RRLMS_SQL_WAREHOUSE_ID")
    if yaml_value:
        return yaml_value

    env_value = os.getenv("RRLMS_SQL_WAREHOUSE_ID")
    if env_value:
        return env_value.strip()

    raise RuntimeError("Warehouse ID is required. Pass --warehouse-id or set RRLMS_SQL_WAREHOUSE_ID.")


def read_app_yaml_env_value(env_name: str) -> str | None:
    if not APP_YAML_PATH.exists():
        return None

    lines = APP_YAML_PATH.read_text(encoding="utf-8").splitlines()
    for index, line in enumerate(lines):
        if line.strip() == f"- name: {env_name}" and index + 1 < len(lines):
            next_line = lines[index + 1].strip()
            if next_line.startswith("value:"):
                return next_line.split(":", 1)[1].strip().strip("'\"")
    return None


def resolve_catalog(args: argparse.Namespace) -> str:
    if args.catalog:
        return args.catalog.strip()

    yaml_value = read_app_yaml_env_value("RRLMS_CATALOG")
    if yaml_value:
        return yaml_value

    env_value = os.getenv("RRLMS_CATALOG")
    if env_value:
        return env_value.strip()

    return "main"


def resolve_schema(args: argparse.Namespace) -> str:
    if args.schema:
        return args.schema.strip()

    yaml_value = read_app_yaml_env_value("RRLMS_SCHEMA")
    if yaml_value:
        return yaml_value

    env_value = os.getenv("RRLMS_SCHEMA")
    if env_value:
        return env_value.strip()

    return "rrlms"


def load_statements(ddl_path: Path, *, catalog: str, schema: str) -> list[str]:
    if ddl_path.resolve() == DDL_PATH.resolve():
        def qualify(table_name: str) -> str:
            return f"{catalog}.{schema}.{table_name}"

        return [
            f"CREATE SCHEMA IF NOT EXISTS {catalog}.{schema}",
            *build_bootstrap_statements(qualify, enable_databricks_column_defaults=True),
        ]

    raw_text = ddl_path.read_text(encoding="utf-8")
    content_lines = [
        line
        for line in raw_text.splitlines()
        if not line.lstrip().startswith("--")
    ]
    statements = [
        statement.strip()
        for statement in "\n".join(content_lines).split(";")
        if statement.strip()
    ]
    if not statements:
        raise RuntimeError(f"No SQL statements were found in {ddl_path}.")
    return statements


def execute_statement(
    *,
    cli_path: str,
    profile: str | None,
    host: str | None,
    warehouse_id: str,
    statement: str,
) -> None:
    command = [cli_path]
    if profile:
        command.extend(["--profile", profile])
    elif host:
        command.extend(["--host", host])
    command.extend(
        [
            "api",
            "post",
            "/api/2.0/sql/statements",
            "--json",
            json.dumps(
                {
                    "statement": statement,
                    "warehouse_id": warehouse_id,
                    "wait_timeout": "50s",
                }
            ),
        ]
    )
    result = subprocess.run(
        command,
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
    if result.returncode != 0:
        raise RuntimeError(result.stderr.strip() or result.stdout.strip() or "Unknown Databricks SQL error")

    payload = json.loads(result.stdout)
    state = str(payload.get("status", {}).get("state", "")).upper()
    if state != "SUCCEEDED":
        raise RuntimeError(f"Databricks SQL statement did not succeed: {json.dumps(payload)}")


def main() -> int:
    args = build_parser().parse_args()
    cli_path = databricks_cli_path()
    host = normalize_host(args.host) or normalize_host(os.getenv("DATABRICKS_HOST")) or "https://dbc-e26a2f07-7a87.cloud.databricks.com"
    profile = args.profile or os.getenv("DATABRICKS_CONFIG_PROFILE") or detect_profile_for_host(host)
    warehouse_id = resolve_warehouse_id(args)
    catalog = resolve_catalog(args)
    schema = resolve_schema(args)
    ddl_path = Path(args.ddl_path)
    statements = load_statements(ddl_path, catalog=catalog, schema=schema)

    print(f"Applying Databricks schema using warehouse {warehouse_id}")
    if profile:
        print(f"Using Databricks profile {profile}")
    print(f"Target schema: {catalog}.{schema}")

    for index, statement in enumerate(statements, start=1):
        first_line = statement.splitlines()[0].strip()
        print(f"[{index}/{len(statements)}] {first_line}")
        execute_statement(
            cli_path=cli_path,
            profile=profile,
            host=host,
            warehouse_id=warehouse_id,
            statement=statement,
        )

    print("Databricks schema bootstrap completed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
