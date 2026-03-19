from __future__ import annotations

from datetime import datetime, timedelta, timezone
import logging
from typing import Any

from databricks.sdk import WorkspaceClient
from databricks.sdk.service.dashboards import (
    GenieAttachment,
    GenieConversation,
    GenieConversationSummary,
    GenieMessage,
    GenieSpace,
)
from fastapi import HTTPException

from ..config import Settings
from ..lib.auth import ActorContext


LOGGER = logging.getLogger(__name__)
QUERY_RESULT_PREVIEW_LIMIT = 25


class GenieService:
    def __init__(self, settings: Settings):
        self.settings = settings

    def get_shell_state(self, actor: ActorContext) -> dict[str, Any]:
        if not self.settings.genie_space_id:
            return {
                "enabled": False,
                "spaceId": None,
                "spaceTitle": "Genie",
                "spaceDescription": "",
                "authorizationMode": self._authorization_mode(actor),
                "statusMessage": (
                    "Genie is not configured for this deployment. Add a Genie space app resource and "
                    "wire RRLMS_GENIE_SPACE_ID in app.yaml."
                ),
            }

        client = self._workspace_client(actor)
        try:
            space = client.genie.get_space(self.settings.genie_space_id)
        except Exception as error:
            LOGGER.exception("Unable to load Genie space %s", self.settings.genie_space_id)
            raise self._genie_error(error, fallback_detail="Unable to load the configured Genie space.")

        return {
            "enabled": True,
            "spaceId": self.settings.genie_space_id,
            "spaceTitle": space.title or "Genie",
            "spaceDescription": space.description or "",
            "authorizationMode": self._authorization_mode(actor),
            "statusMessage": "",
        }

    def list_conversations(self, actor: ActorContext, *, page_size: int = 12) -> dict[str, Any]:
        space_id = self._required_space_id()
        client = self._workspace_client(actor)
        try:
            response = client.genie.list_conversations(space_id=space_id, page_size=page_size)
        except Exception as error:
            LOGGER.exception("Unable to list Genie conversations for %s", space_id)
            raise self._genie_error(error, fallback_detail="Unable to load recent Genie conversations.")

        items = [
            self._map_conversation_summary(conversation)
            for conversation in response.conversations or []
        ]
        return {
            "items": items,
            "nextPageToken": response.next_page_token,
        }

    def list_messages(self, actor: ActorContext, conversation_id: str) -> dict[str, Any]:
        space_id = self._required_space_id()
        client = self._workspace_client(actor)
        raw_payload = self._raw_list_messages(client, space_id, conversation_id)
        raw_messages = raw_payload.get("messages") if isinstance(raw_payload, dict) else raw_payload
        if not isinstance(raw_messages, list):
            raw_messages = []

        message_records = [
            GenieMessage.from_dict(message)
            for message in raw_messages
            if isinstance(message, dict)
        ]
        message_records.sort(key=lambda message: message.created_timestamp or 0)

        return {
            "conversationId": conversation_id,
            "messages": [
                self._map_message(client, message)
                for message in message_records
            ],
        }

    def start_conversation(self, actor: ActorContext, content: str) -> dict[str, Any]:
        space_id = self._required_space_id()
        client = self._workspace_client(actor)
        try:
            waiter = client.genie.start_conversation(space_id=space_id, content=content)
            started = waiter.response
            message = waiter.result(timeout=timedelta(minutes=2))
        except Exception as error:
            LOGGER.exception("Unable to start Genie conversation for %s", space_id)
            raise self._genie_error(error, fallback_detail="Unable to start a new Genie conversation.")

        conversation = None
        if started and isinstance(started, object):
            conversation = getattr(started, "conversation", None)
        if conversation is None:
            conversation = self._conversation_from_message(message)

        return {
            "conversation": self._map_conversation(conversation),
            "message": self._map_message(client, message),
        }

    def create_message(self, actor: ActorContext, conversation_id: str, content: str) -> dict[str, Any]:
        space_id = self._required_space_id()
        client = self._workspace_client(actor)
        try:
            message = client.genie.create_message_and_wait(
                space_id=space_id,
                conversation_id=conversation_id,
                content=content,
                timeout=timedelta(minutes=2),
            )
        except Exception as error:
            LOGGER.exception("Unable to create Genie message for %s/%s", space_id, conversation_id)
            raise self._genie_error(error, fallback_detail="Unable to send the Genie message.")

        return {
            "conversation": {
                "id": conversation_id,
                "title": "",
                "createdAt": None,
            },
            "message": self._map_message(client, message),
        }

    def _workspace_client(self, actor: ActorContext) -> WorkspaceClient:
        if self._use_user_authorization(actor):
            return WorkspaceClient(
                host=self.settings.databricks_host,
                token=actor.user_token,
            )
        if self.settings.databricks_host:
            return WorkspaceClient(host=self.settings.databricks_host)
        return WorkspaceClient()

    def _raw_list_messages(
        self,
        client: WorkspaceClient,
        space_id: str,
        conversation_id: str,
    ) -> Any:
        try:
            return client.genie._api.do(
                "GET",
                f"/api/2.0/genie/spaces/{space_id}/conversations/{conversation_id}/messages",
                headers={"Accept": "application/json"},
            )
        except Exception as error:
            LOGGER.exception("Unable to list Genie messages for %s/%s", space_id, conversation_id)
            raise self._genie_error(error, fallback_detail="Unable to load Genie conversation history.")

    def _map_conversation_summary(self, conversation: GenieConversationSummary) -> dict[str, Any]:
        return {
            "id": conversation.conversation_id,
            "title": conversation.title,
            "createdAt": self._timestamp_to_iso(conversation.created_timestamp),
        }

    def _map_conversation(self, conversation: GenieConversation | None) -> dict[str, Any]:
        return {
            "id": conversation.conversation_id if conversation else "",
            "title": conversation.title if conversation else "",
            "createdAt": self._timestamp_to_iso(
                conversation.created_timestamp if conversation else None,
            ),
        }

    def _map_message(self, client: WorkspaceClient, message: GenieMessage) -> dict[str, Any]:
        return {
            "id": message.message_id or message.id,
            "conversationId": message.conversation_id,
            "spaceId": message.space_id,
            "content": message.content,
            "status": message.status.value if message.status else None,
            "createdAt": self._timestamp_to_iso(message.created_timestamp),
            "updatedAt": self._timestamp_to_iso(message.last_updated_timestamp),
            "errorMessage": message.error.error if message.error else None,
            "attachments": [
                self._map_attachment(client, message, attachment)
                for attachment in message.attachments or []
            ],
        }

    def _map_attachment(
        self,
        client: WorkspaceClient,
        message: GenieMessage,
        attachment: GenieAttachment,
    ) -> dict[str, Any]:
        query_result = None
        if attachment.query and attachment.attachment_id:
            query_result = self._query_result_preview(
                client,
                conversation_id=message.conversation_id,
                message_id=message.message_id or message.id,
                attachment_id=attachment.attachment_id,
                row_count=attachment.query.query_result_metadata.row_count
                if attachment.query.query_result_metadata
                else None,
                is_truncated=attachment.query.query_result_metadata.is_truncated
                if attachment.query.query_result_metadata
                else None,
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

    def _query_result_preview(
        self,
        client: WorkspaceClient,
        *,
        conversation_id: str,
        message_id: str,
        attachment_id: str,
        row_count: int | None,
        is_truncated: bool | None,
    ) -> dict[str, Any] | None:
        space_id = self._required_space_id()
        try:
            response = client.genie.get_message_attachment_query_result(
                space_id=space_id,
                conversation_id=conversation_id,
                message_id=message_id,
                attachment_id=attachment_id,
            )
        except Exception:
            LOGGER.warning(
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
        preview_rows = rows[:QUERY_RESULT_PREVIEW_LIMIT]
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

    def _conversation_from_message(self, message: GenieMessage) -> GenieConversation:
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

    def _authorization_mode(self, actor: ActorContext) -> str:
        return "user" if self._use_user_authorization(actor) else "app"

    def _use_user_authorization(self, actor: ActorContext) -> bool:
        return bool(
            self.settings.use_databricks_user_auth
            and actor.user_token
            and self.settings.databricks_host
        )

    def _required_space_id(self) -> str:
        if self.settings.genie_space_id:
            return self.settings.genie_space_id
        raise HTTPException(
            status_code=503,
            detail="Genie is not configured for this deployment.",
        )

    def _genie_error(self, error: Exception, *, fallback_detail: str) -> HTTPException:
        detail = str(error).strip() or fallback_detail
        return HTTPException(status_code=502, detail=detail)

    @staticmethod
    def _timestamp_to_iso(value: int | None) -> str | None:
        if value is None:
            return None
        return datetime.fromtimestamp(value, tz=timezone.utc).isoformat().replace("+00:00", "Z")