# Breadcrumbs: backend > app > repositories > request queries
# Purpose: Own request-intake and correspondence read helpers for the repository layer.
# Public contract: Exports request query helpers used by the requests repository facade.
from __future__ import annotations

from typing import Any

from ..sql import table_names as tables


def list_adhoc_requests(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "requests/select_active_adhoc_requests.sql",
        user_token=user_token,
        table=repository.qualify(tables.ADHOC_REQUESTS),
    )
    return [_map_adhoc_request_row(repository, row) for row in rows]


def get_adhoc_request(repository, request_id: str, *, user_token: str | None = None) -> dict[str, Any] | None:
    row = repository._fetch_one_sql(
        "requests/select_adhoc_request_by_id.sql",
        [request_id],
        user_token=user_token,
        table=repository.qualify(tables.ADHOC_REQUESTS),
    )
    return None if row is None else _map_adhoc_request_row(repository, row)


def list_report_change_requests(repository, *, user_token: str | None = None) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "requests/select_active_report_change_requests.sql",
        user_token=user_token,
        table=repository.qualify(tables.REPORT_CHANGE_REQUESTS),
    )
    return [_map_report_change_request_row(row) for row in rows]


def get_report_change_request(
    repository,
    request_id: str,
    *,
    user_token: str | None = None,
) -> dict[str, Any] | None:
    row = repository._fetch_one_sql(
        "requests/select_report_change_request_by_id.sql",
        [request_id],
        user_token=user_token,
        table=repository.qualify(tables.REPORT_CHANGE_REQUESTS),
    )
    return None if row is None else _map_report_change_request_row(row)


def list_request_correspondence(
    repository,
    parent_entity_type: str,
    parent_entity_id: str,
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "requests/select_correspondence_by_parent.sql",
        [parent_entity_type, parent_entity_id],
        user_token=user_token,
        table=repository.qualify(tables.CORRESPONDENCE),
    )
    return [_map_correspondence_row(repository, row) for row in rows]


def _map_adhoc_request_row(repository, row: dict[str, Any]) -> dict[str, Any]:
    return {
        **dict(row),
        "impacted_staff_json": repository._parse_json(row.get("impacted_staff_json"), []),
        "submit_elsewhere": bool(row.get("submit_elsewhere", 0)),
        "is_active": bool(row.get("is_active", 0)),
    }


def _map_report_change_request_row(row: dict[str, Any]) -> dict[str, Any]:
    return {
        **dict(row),
        "is_active": bool(row.get("is_active", 0)),
    }


def _map_correspondence_row(repository, row: dict[str, Any]) -> dict[str, Any]:
    return {
        **dict(row),
        "participants_json": repository._parse_json(row.get("participants_json"), []),
        "is_active": bool(row.get("is_active", 0)),
    }


__all__ = [
    "get_adhoc_request",
    "get_report_change_request",
    "list_adhoc_requests",
    "list_report_change_requests",
    "list_request_correspondence",
]
