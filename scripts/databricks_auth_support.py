# Breadcrumbs: scripts > databricks auth support
# Purpose: Share Databricks CLI profile, host, and token helpers across repo automation scripts.
# Public contract: Exports config-file and CLI auth helpers used by Databricks smoke checks and deployment scripts.
from __future__ import annotations

from configparser import ConfigParser
import json
import os
from pathlib import Path
import shutil
import subprocess
from typing import Iterable

from databricks.sdk import WorkspaceClient

from backend.app.lib.databricks_runtime import resolve_app_databricks_credentials

REPO_ROOT = Path(__file__).resolve().parents[1]
APP_YAML_PATH = REPO_ROOT / "app.yaml"


# Section: Databricks CLI and profile helpers

def normalize_host(host: str | None) -> str | None:
    return None if host is None else host.rstrip("/")


def load_databricks_config() -> ConfigParser | None:
    config_path = Path.home() / ".databrickscfg"
    if not config_path.exists():
        return None
    parser = ConfigParser(interpolation=None)
    parser.read(config_path)
    return parser


def select_profile_name(matching_profiles: list[str], available_profiles: Iterable[str]) -> str | None:
    available = list(available_profiles)
    if len(matching_profiles) == 1:
        return matching_profiles[0]
    for preferred in ("dev", "DEFAULT"):
        if preferred in matching_profiles:
            return preferred
    if matching_profiles:
        return matching_profiles[0]
    for preferred in ("dev", "DEFAULT"):
        if preferred in available:
            return preferred
    return available[0] if len(available) == 1 else None


def detect_profile_for_host(host: str | None) -> str | None:
    parser = load_databricks_config()
    if parser is None:
        return None
    normalized_host = normalize_host(host)
    matching_profiles = [
        section
        for section in parser.sections()
        if normalize_host(parser.get(section, "host", fallback=None)) == normalized_host
    ]
    return select_profile_name(matching_profiles, parser.sections())


def resolve_profile_host(profile: str | None) -> str | None:
    if not profile:
        return None
    parser = load_databricks_config()
    if parser is None or not parser.has_section(profile):
        return None
    return normalize_host(parser.get(profile, "host", fallback=None))


def find_databricks_cli() -> str:
    databricks_cli = shutil.which("databricks")
    if databricks_cli:
        return databricks_cli
    try:
        import winreg

        windows_paths: list[str] = []
        for root, subkey in (
            (winreg.HKEY_LOCAL_MACHINE, r"SYSTEM\CurrentControlSet\Control\Session Manager\Environment"),
            (winreg.HKEY_CURRENT_USER, r"Environment"),
        ):
            with winreg.OpenKey(root, subkey) as key:
                path_value, _ = winreg.QueryValueEx(key, "Path")
                if path_value:
                    windows_paths.append(str(path_value))
        combined_path = os.pathsep.join(windows_paths + [os.environ.get("PATH", "")])
        databricks_cli = shutil.which("databricks", path=combined_path)
    except Exception:
        databricks_cli = shutil.which("databricks", path=os.environ.get("PATH", ""))
    if databricks_cli is None:
        raise RuntimeError("Databricks CLI is not on PATH.")
    return databricks_cli


def databricks_cli_json(*, command: list[str], host: str | None = None, profile: str | None = None) -> dict:
    arguments = [find_databricks_cli()]
    if profile:
        arguments.extend(["--profile", profile])
    elif host:
        arguments.extend(["--host", host])
    arguments.extend(command)
    result = subprocess.run(arguments, check=True, capture_output=True, text=True)
    return json.loads(result.stdout.strip())


def workspace_auth_via_cli(*, host: str | None, profile: str | None) -> tuple[str, str | None]:
    payload = databricks_cli_json(
        command=["current-user", "me", "--output", "json"],
        host=host,
        profile=profile,
    )
    current_user_name = payload.get("userName") or payload.get("displayName") or "authenticated user"
    return current_user_name, profile


def sql_access_token_for_profile(*, host: str | None, profile: str | None) -> str | None:
    payload = databricks_cli_json(
        command=["auth", "token", "--output", "json"],
        host=host,
        profile=profile,
    )
    token = str(payload.get("access_token") or "").strip()
    return token or None


def resolve_workspace_client(*, host: str | None, profile: str | None, settings) -> tuple[WorkspaceClient, str | None]:
    resolved_profile = profile or os.getenv("DATABRICKS_CONFIG_PROFILE") or detect_profile_for_host(host)
    if resolved_profile:
        os.environ["DATABRICKS_CONFIG_PROFILE"] = resolved_profile
    if host is None:
        try:
            return resolve_app_databricks_credentials(settings).build_workspace_client(), resolved_profile
        except RuntimeError:
            return WorkspaceClient(), resolved_profile
    if settings.databricks_token:
        return WorkspaceClient(host=host, token=settings.databricks_token), resolved_profile
    if settings.databricks_client_id and settings.databricks_client_secret:
        return WorkspaceClient(host=host, client_id=settings.databricks_client_id, client_secret=settings.databricks_client_secret), resolved_profile
    return WorkspaceClient(host=host, profile=resolved_profile), resolved_profile


# Section: repo configuration helpers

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


def resolve_sql_http_path(*, explicit_http_path: str | None, explicit_warehouse_id: str | None, settings) -> str | None:
    if explicit_http_path:
        return explicit_http_path
    if explicit_warehouse_id:
        return f"/sql/1.0/warehouses/{explicit_warehouse_id}"
    if settings.databricks_http_path:
        return settings.databricks_http_path
    warehouse_id = settings.databricks_sql_warehouse_id or read_app_yaml_env_value("RRLMS_SQL_WAREHOUSE_ID")
    return None if not warehouse_id else f"/sql/1.0/warehouses/{warehouse_id}"


def row_to_dict(row) -> dict[str, object]:
    if hasattr(row, "asDict"):
        return row.asDict()
    if isinstance(row, dict):
        return row
    if isinstance(row, (list, tuple)):
        return {"current_catalog": row[0], "current_schema": row[1], "probe_value": row[2]}
    return {"value": str(row)}
