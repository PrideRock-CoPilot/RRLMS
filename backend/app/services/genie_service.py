# Breadcrumbs: backend > app > services > genie service
# Purpose: Coordinate Genie workspace calls while delegating payload shaping to focused helpers.
# Public contract: Exports GenieService for shell state, conversation, and message operations.
from __future__ import annotations

from datetime import timedelta
import logging
from typing import Any

from databricks.sdk import WorkspaceClient
from databricks.sdk.service.dashboards import GenieMessage
from fastapi import HTTPException

from ..config import Settings
from ..lib.auth import ActorContext
from ..lib.databricks_runtime import resolve_app_databricks_credentials
from .genie_payloads import (
    conversation_from_message,
    genie_authorization_mode,
    map_conversation,
    map_conversation_summary,
    map_message,
    uses_user_genie_authorization,
)
from .genie_query_preview import load_query_result_preview


LOGGER = logging.getLogger(__name__)
QUERY_RESULT_PREVIEW_LIMIT = 25


# Section: Genie API coordination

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
                "authorizationMode": genie_authorization_mode(self.settings, actor),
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
            "authorizationMode": genie_authorization_mode(self.settings, actor),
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

        return {
            "items": [
                map_conversation_summary(conversation)
                for conversation in response.conversations or []
            ],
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
                map_message(message, self._build_preview_loader(client))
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

        conversation = getattr(started, "conversation", None) if started else None
        if conversation is None:
            conversation = conversation_from_message(message)
        return {
            "conversation": map_conversation(conversation),
            "message": map_message(message, self._build_preview_loader(client)),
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
            "conversation": {"id": conversation_id, "title": "", "createdAt": None},
            "message": map_message(message, self._build_preview_loader(client)),
        }

    def _workspace_client(self, actor: ActorContext) -> WorkspaceClient:
        if uses_user_genie_authorization(self.settings, actor):
            return WorkspaceClient(
                host=self.settings.databricks_host,
                token=actor.user_token,
            )
        return resolve_app_databricks_credentials(self.settings).build_workspace_client()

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

    def _build_preview_loader(self, client: WorkspaceClient):
        space_id = self._required_space_id()
        return lambda conversation_id, message_id, attachment_id, row_count, is_truncated: load_query_result_preview(
            client,
            space_id=space_id,
            conversation_id=conversation_id,
            message_id=message_id,
            attachment_id=attachment_id,
            row_count=row_count,
            is_truncated=is_truncated,
            preview_limit=QUERY_RESULT_PREVIEW_LIMIT,
            logger=LOGGER,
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
