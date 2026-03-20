# Breadcrumbs: backend > app > repositories > base runtime
# Purpose: Own shared repository date and Databricks connector runtime helpers.
# Public contract: Exports shared repository runtime helpers for timestamps and connector validation.
from __future__ import annotations

from datetime import datetime, timezone
from importlib.metadata import PackageNotFoundError, version as package_version
import re


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def date_only(value: str | None) -> str | None:
    if not value:
        return value
    return value.split("T", 1)[0]


def parse_version_parts(version_text: str) -> tuple[int, ...]:
    parts: list[int] = []
    for token in version_text.split("."):
        match = re.match(r"(\d+)", token)
        if not match:
            break
        parts.append(int(match.group(1)))
    return tuple(parts)


def ensure_supported_databricks_connector() -> None:
    try:
        installed_version = package_version("databricks-sql-connector")
    except PackageNotFoundError as error:
        raise RuntimeError("databricks-sql-connector must be installed for Databricks backend support") from error

    if parse_version_parts(installed_version) < (3, 0, 0):
        raise RuntimeError(
            "databricks-sql-connector>=3.0.0 is required because RRLMS relies on native parameterized query execution for Azure Databricks"
        )


__all__ = ["date_only", "ensure_supported_databricks_connector", "utc_now_iso"]
