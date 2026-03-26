# Breadcrumbs: backend > app > repositories > submission governance queries
# Purpose: Own submission governance read helpers for attestation, evidence, external-event, and corrective-action records.
# Public contract: Exports submission governance query helpers used by the submissions repository facade.
from __future__ import annotations

from typing import Any

from ..sql import table_names as tables


def list_submission_attestations(
    repository,
    submission_id: str,
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "submissions/select_submission_attestations_by_submission.sql",
        [submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_ATTESTATIONS),
    )
    return [_map_attestation_row(row) for row in rows]


def get_submission_attestation(
    repository,
    submission_id: str,
    attestation_id: str,
    *,
    user_token: str | None = None,
) -> dict[str, Any] | None:
    row = repository._fetch_one_sql(
        "submissions/select_submission_attestation_by_id_and_submission.sql",
        [attestation_id, submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_ATTESTATIONS),
    )
    return None if row is None else _map_attestation_row(row)


def list_active_submission_attestations(
    repository,
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "submissions/select_active_submission_attestations.sql",
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_ATTESTATIONS),
    )
    return [_map_attestation_row(row) for row in rows]


def list_submission_external_events(
    repository,
    submission_id: str,
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "submissions/select_submission_external_events_by_submission.sql",
        [submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_EXTERNAL_EVENTS),
    )
    return [_map_external_event_row(repository, row) for row in rows]


def get_submission_external_event(
    repository,
    submission_id: str,
    event_id: str,
    *,
    user_token: str | None = None,
) -> dict[str, Any] | None:
    row = repository._fetch_one_sql(
        "submissions/select_submission_external_event_by_id_and_submission.sql",
        [event_id, submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_EXTERNAL_EVENTS),
    )
    return None if row is None else _map_external_event_row(repository, row)


def list_submission_evidence(
    repository,
    submission_id: str,
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "submissions/select_submission_evidence_by_submission.sql",
        [submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_EVIDENCE),
    )
    return [_map_evidence_row(row) for row in rows]


def list_submission_corrective_actions(
    repository,
    submission_id: str,
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "submissions/select_submission_corrective_actions_by_submission.sql",
        [submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_CORRECTIVE_ACTIONS),
    )
    return [_map_corrective_action_row(row) for row in rows]


def get_submission_corrective_action(
    repository,
    submission_id: str,
    corrective_action_id: str,
    *,
    user_token: str | None = None,
) -> dict[str, Any] | None:
    row = repository._fetch_one_sql(
        "submissions/select_submission_corrective_action_by_id_and_submission.sql",
        [corrective_action_id, submission_id],
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_CORRECTIVE_ACTIONS),
    )
    return None if row is None else _map_corrective_action_row(row)


def list_active_submission_corrective_actions(
    repository,
    *,
    user_token: str | None = None,
) -> list[dict[str, Any]]:
    rows = repository._fetch_all_sql(
        "submissions/select_active_submission_corrective_actions.sql",
        user_token=user_token,
        table=repository.qualify(tables.SUBMISSION_CORRECTIVE_ACTIONS),
    )
    return [_map_corrective_action_row(row) for row in rows]


def _map_attestation_row(row: dict[str, Any]) -> dict[str, Any]:
    return {
        **dict(row),
        "is_active": bool(row.get("is_active", 0)),
    }


def _map_external_event_row(repository, row: dict[str, Any]) -> dict[str, Any]:
    return {
        **dict(row),
        "metadata_json": repository._parse_json(row.get("metadata_json"), {}),
        "is_active": bool(row.get("is_active", 0)),
    }


def _map_evidence_row(row: dict[str, Any]) -> dict[str, Any]:
    return {
        **dict(row),
        "is_active": bool(row.get("is_active", 0)),
    }


def _map_corrective_action_row(row: dict[str, Any]) -> dict[str, Any]:
    return {
        **dict(row),
        "is_active": bool(row.get("is_active", 0)),
    }


__all__ = [
    "get_submission_attestation",
    "get_submission_corrective_action",
    "get_submission_external_event",
    "list_active_submission_attestations",
    "list_active_submission_corrective_actions",
    "list_submission_attestations",
    "list_submission_corrective_actions",
    "list_submission_evidence",
    "list_submission_external_events",
]
