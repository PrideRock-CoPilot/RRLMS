# Breadcrumbs: scripts > repo file audit architecture
# Purpose: Provide targeted architecture-boundary checks for the repo audit so shared cross-cutting seams stay centralized.
# Public contract: Exports architecture_failures for repo-file-audit callers that enforce SQL, auth, mail, and API-client boundaries.
from __future__ import annotations

from pathlib import Path
import re


AUTH_HEADER_NAMES = (
    "x-forwarded-access-token",
    "x-forwarded-preferred-username",
    "x-forwarded-user",
    "x-forwarded-email",
)
DIRECT_DB_ACCESS_RE = re.compile(r"\b[\w.]+\.db\.(?:execute|fetch_all|fetch_one)\(")
MAIL_TRANSPORT_RE = re.compile(r"^\s*(?:import smtplib|from email\.message import EmailMessage)\b", re.MULTILINE)
RAW_REPOSITORY_HELPER_RE = re.compile(
    r"\b[\w.]+\.repository\._(?:execute_sql|fetch_all_sql|fetch_one_sql|insert|update|upsert)\(",
)
FRONTEND_API_RE = re.compile(r"\bapiRequest\(")


# Section: architecture boundary checks

def architecture_failures(path: Path, text: str) -> list[str]:
    rel = path.as_posix()
    failures: list[str] = []
    if rel.startswith("backend/app/services/") and _uses_low_level_sql(text):
        failures.append("SQL_BOUNDARY_BYPASS")
    if _is_backend_python(rel) and not rel.startswith("backend/app/lib/auth"):
        if any(header_name in text for header_name in AUTH_HEADER_NAMES):
            failures.append("AUTH_HEADER_BYPASS")
    if _is_backend_python(rel) and rel != "backend/app/services/notification_delivery.py":
        if MAIL_TRANSPORT_RE.search(text):
            failures.append("MAIL_DELIVERY_BYPASS")
    if rel.startswith("src/app/") and path.suffix.lower() in {".ts", ".tsx"}:
        if not rel.startswith("src/app/lib/rrlms-api/") and FRONTEND_API_RE.search(text):
            failures.append("API_CLIENT_BYPASS")
    return failures


def _is_backend_python(rel: str) -> bool:
    return rel.startswith("backend/app/") and rel.endswith(".py")


def _uses_low_level_sql(text: str) -> bool:
    return bool(RAW_REPOSITORY_HELPER_RE.search(text) or DIRECT_DB_ACCESS_RE.search(text))


__all__ = ["architecture_failures"]
