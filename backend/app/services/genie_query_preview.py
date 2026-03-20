# Breadcrumbs: backend > app > services > genie query preview
# Purpose: Load and normalize Genie query preview results outside the main service orchestrator.
# Public contract: Exports query-preview loading helpers used by the Genie service.
from __future__ import annotations

import logging
from typing import Any

from databricks.sdk import WorkspaceClient


def load_query_result_preview(
    client: WorkspaceClient,
    *,
    space_id: str,
    conversation_id: str,
    message_id: str,
    attachment_id: str,
    row_count: int | None,
    is_truncated: bool | None,
    preview_limit: int,
    logger: logging.Logger,
) -> dict[str, Any] | None:
    try:
        response = client.genie.get_message_attachment_query_result(
            space_id=space_id,
            conversation_id=conversation_id,
            message_id=message_id,
            attachment_id=attachment_id,
        )
    except Exception:
        logger.warning(
            "Unable to load query preview for Genie attachment %s in conversation %s",
            attachment_id,
            conversation_id,
        )
        return {
            "columns": [],
            "rows": [],
            "rowCount": row_count,
            "previewRowCount": 0,
            "isTruncated": bool(is_truncated),
            "statementState": None,
        }

    statement_response = response.statement_response
    if statement_response is None:
        return None

    columns = [
        column.name or f"Column {index + 1}"
        for index, column in enumerate(
            (statement_response.manifest.schema.columns or [])
            if statement_response.manifest and statement_response.manifest.schema
            else []
        )
    ]
    rows = statement_response.result.data_array or [] if statement_response.result else []
    preview_rows = rows[:preview_limit]
    return {
        "columns": columns,
        "rows": preview_rows,
        "rowCount": (
            statement_response.manifest.total_row_count
            if statement_response.manifest and statement_response.manifest.total_row_count is not None
            else row_count
        ),
        "previewRowCount": len(preview_rows),
        "isTruncated": (
            statement_response.manifest.truncated
            if statement_response.manifest and statement_response.manifest.truncated is not None
            else bool(is_truncated)
        ),
        "statementState": (
            statement_response.status.state.value
            if statement_response.status and statement_response.status.state
            else None
        ),
    }
