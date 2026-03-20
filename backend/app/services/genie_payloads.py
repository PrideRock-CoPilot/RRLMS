# Breadcrumbs: backend > app > services > genie payloads
# Purpose: Normalize Genie SDK objects into API-facing payloads and shared auth-mode helpers.
# Public contract: Exports Genie payload mappers used by the Genie service.
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Callable

from databricks.sdk.service.dashboards import (
    GenieAttachment,
    GenieConversation,
    GenieConversationSummary,
    GenieMessage,
)

from ..config import Settings
from ..lib.auth import ActorContext


def genie_authorization_mode(settings: Settings, actor: ActorContext) -> str:
    return "user" if uses_user_genie_authorization(settings, actor) else "app"


def uses_user_genie_authorization(settings: Settings, actor: ActorContext) -> bool:
    return bool(
        settings.use_databricks_user_auth
        and actor.user_token
        and settings.databricks_host
    )


def map_conversation_summary(conversation: GenieConversationSummary) -> dict[str, Any]:
    return {
        "id": conversation.conversation_id,
        "title": conversation.title,
        "createdAt": timestamp_to_iso(conversation.created_timestamp),
    }


def map_conversation(conversation: GenieConversation | None) -> dict[str, Any]:
    return {
        "id": conversation.conversation_id if conversation else "",
        "title": conversation.title if conversation else "",
        "createdAt": timestamp_to_iso(
            conversation.created_timestamp if conversation else None,
        ),
    }


def map_message(
    message: GenieMessage,
    query_result_preview: Callable[[str, str, str, int | None, bool | None], dict[str, Any] | None],
) -> dict[str, Any]:
    message_id = message.message_id or message.id or ""
    return {
        "id": message_id,
        "conversationId": message.conversation_id,
        "spaceId": message.space_id,
        "content": message.content,
        "status": message.status.value if message.status else None,
        "createdAt": timestamp_to_iso(message.created_timestamp),
        "updatedAt": timestamp_to_iso(message.last_updated_timestamp),
        "errorMessage": message.error.error if message.error else None,
        "attachments": [
            map_attachment(message, attachment, query_result_preview)
            for attachment in message.attachments or []
        ],
    }


def map_attachment(
    message: GenieMessage,
    attachment: GenieAttachment,
    query_result_preview: Callable[[str, str, str, int | None, bool | None], dict[str, Any] | None],
) -> dict[str, Any]:
    query_result = None
    if attachment.query and attachment.attachment_id:
        query_metadata = attachment.query.query_result_metadata
        query_result = query_result_preview(
            message.conversation_id,
            message.message_id or message.id or "",
            attachment.attachment_id,
            query_metadata.row_count if query_metadata else None,
            query_metadata.is_truncated if query_metadata else None,
        )

    return {
        "id": attachment.attachment_id or "",
        "text": attachment.text.content if attachment.text else None,
        "query": (
            {
                "title": attachment.query.title,
                "description": attachment.query.description,
                "sql": attachment.query.query,
                "statementId": attachment.query.statement_id,
                "result": query_result,
            }
            if attachment.query
            else None
        ),
    }


def conversation_from_message(message: GenieMessage) -> GenieConversation:
    conversation_id = message.conversation_id
    return GenieConversation(
        id=conversation_id,
        conversation_id=conversation_id,
        created_timestamp=message.created_timestamp,
        last_updated_timestamp=message.last_updated_timestamp,
        space_id=message.space_id,
        title=message.content,
        user_id=message.user_id or 0,
    )


def timestamp_to_iso(value: int | None) -> str | None:
    if value is None:
        return None
    return datetime.fromtimestamp(value, tz=timezone.utc).isoformat().replace("+00:00", "Z")
