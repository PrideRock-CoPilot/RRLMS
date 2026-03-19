from __future__ import annotations

import logging
from typing import Any

from ..config import Settings
from ..domain.constants import (
    NOTIFICATION_STATUS_FAILED,
    NOTIFICATION_STATUS_QUEUED,
    NOTIFICATION_STATUS_SENT,
)
from ..lib.auth import ActorContext
from ..repositories.rrlms_repository import RrlmsRepository
from .support import build_system_actor


LOGGER = logging.getLogger(__name__)


class NotificationService:
    def __init__(self, repository: RrlmsRepository, settings: Settings):
        self.repository = repository
        self.settings = settings

    def queue_events(
        self,
        *,
        trigger_event: str,
        entity_type: str,
        entity_id: str,
        actor: ActorContext,
        context: dict[str, Any],
    ) -> list[dict[str, Any]]:
        events: list[dict[str, Any]] = []
        for rule in self.repository.list_notification_rule_rows():
            if not bool(rule.get("enabled", 1)):
                continue
            if str(rule.get("trigger_event", "")).strip().upper() != trigger_event.strip().upper():
                continue
            if self._has_open_event(
                trigger_event=trigger_event,
                entity_type=entity_type,
                entity_id=entity_id,
                channel=str(rule.get("channel", "EMAIL")),
            ):
                continue
            event = self.repository.create_notification_event(
                {
                    "trigger_event": trigger_event,
                    "channel": rule.get("channel", "EMAIL"),
                    "recipients": rule.get("recipients", ""),
                    "subject": self._render_subject(trigger_event, context),
                    "body": self._render_body(context),
                    "status": NOTIFICATION_STATUS_QUEUED,
                    "related_entity_type": entity_type,
                    "related_entity_id": entity_id,
                    "created_by": actor.actor_name,
                },
                actor,
            )
            events.append(event)
        return events

    def dispatch_pending_events(self) -> int:
        system_actor = build_system_actor(self.settings)
        events = [
            event
            for event in self.repository.list_notification_events()
            if str(event.get("status", "")).upper() == NOTIFICATION_STATUS_QUEUED
        ]
        processed = 0
        for event in events:
            processed += 1
            try:
                self._deliver_event(event)
                self.repository.update_notification_event(
                    event["id"],
                    {
                        "status": NOTIFICATION_STATUS_SENT,
                        "attempts": int(event.get("attempts") or 0) + 1,
                        "sent_at": self._now(),
                        "error_message": "",
                    },
                    system_actor,
                )
            except Exception as error:  # pragma: no cover - defensive path
                LOGGER.exception("Notification delivery failed for %s", event["id"])
                self.repository.update_notification_event(
                    event["id"],
                    {
                        "status": NOTIFICATION_STATUS_FAILED,
                        "attempts": int(event.get("attempts") or 0) + 1,
                        "error_message": str(error),
                    },
                    system_actor,
                )
        return processed

    def _deliver_event(self, event: dict[str, Any]) -> None:
        sink = self.settings.notification_sink
        if sink == "disabled":
            return
        LOGGER.info(
            "Notification[%s] sent via %s for %s/%s",
            event["id"],
            event.get("channel", "EMAIL"),
            event.get("related_entity_type", "entity"),
            event.get("related_entity_id", "unknown"),
        )

    def _has_open_event(
        self,
        *,
        trigger_event: str,
        entity_type: str,
        entity_id: str,
        channel: str,
    ) -> bool:
        for event in self.repository.list_notification_events():
            if str(event.get("is_active", 1)) in {"0", "False", "false"}:
                continue
            if str(event.get("trigger_event", "")).strip().upper() != trigger_event.strip().upper():
                continue
            if str(event.get("related_entity_type", "")).strip() != entity_type.strip():
                continue
            if str(event.get("related_entity_id", "")).strip() != entity_id.strip():
                continue
            if str(event.get("channel", "")).strip().upper() != channel.strip().upper():
                continue
            status = str(event.get("status", "")).strip().upper()
            if status in {NOTIFICATION_STATUS_QUEUED, NOTIFICATION_STATUS_SENT}:
                return True
        return False

    @staticmethod
    def _render_subject(trigger_event: str, context: dict[str, Any]) -> str:
        report_name = context.get("report_name") or context.get("reportName") or "RRLMS event"
        submission_id = context.get("submission_id") or context.get("submissionId")
        suffix = f" ({submission_id})" if submission_id else ""
        return f"{trigger_event.replace('_', ' ').title()}: {report_name}{suffix}"

    @staticmethod
    def _render_body(context: dict[str, Any]) -> str:
        return "\n".join(
            f"{key}: {value}"
            for key, value in context.items()
            if value not in (None, "")
        )

    @staticmethod
    def _now() -> str:
        from .support import utc_now_iso

        return utc_now_iso()
