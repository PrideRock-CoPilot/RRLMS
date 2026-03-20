# Breadcrumbs: backend > app > services > notification delivery
# Purpose: Provide provider-neutral notification delivery adapters for log, disabled, and SMTP-backed transports.
# Public contract: Exports build_notification_provider used by the notification service orchestration layer.
from __future__ import annotations

from dataclasses import dataclass
import logging
import smtplib
from email.message import EmailMessage
from typing import Protocol


LOGGER = logging.getLogger(__name__)


# Section: notification providers

class NotificationProvider(Protocol):
    provider_name: str

    def send(self, *, channel: str, recipients: str, subject: str, body: str) -> str | None:
        ...


@dataclass(frozen=True)
class DisabledNotificationProvider:
    provider_name: str = "disabled"

    def send(self, *, channel: str, recipients: str, subject: str, body: str) -> str | None:
        return None


@dataclass(frozen=True)
class LogNotificationProvider:
    provider_name: str = "log"

    def send(self, *, channel: str, recipients: str, subject: str, body: str) -> str | None:
        LOGGER.info("Notification via %s to %s: %s", channel, recipients, subject)
        return None


@dataclass(frozen=True)
class SmtpNotificationProvider:
    host: str
    port: int
    username: str | None
    password: str | None
    sender_email: str
    sender_name: str
    use_tls: bool
    provider_name: str = "smtp"

    def send(self, *, channel: str, recipients: str, subject: str, body: str) -> str | None:
        if channel.strip().upper() != "EMAIL":
            LOGGER.info("SMTP provider cannot deliver channel %s; no-op", channel)
            return None
        message = EmailMessage()
        message["Subject"] = subject
        message["From"] = f"{self.sender_name} <{self.sender_email}>"
        message["To"] = recipients
        message.set_content(body)
        with smtplib.SMTP(self.host, self.port) as client:
            if self.use_tls:
                client.starttls()
            if self.username and self.password:
                client.login(self.username, self.password)
            client.send_message(message)
        return None


def build_notification_provider(settings) -> NotificationProvider:
    sink = settings.notification_sink
    if sink == "disabled":
        return DisabledNotificationProvider()
    if sink == "smtp" and settings.notification_smtp_host and settings.notification_sender_email:
        return SmtpNotificationProvider(
            host=settings.notification_smtp_host,
            port=settings.notification_smtp_port,
            username=settings.notification_smtp_username,
            password=settings.notification_smtp_password,
            sender_email=settings.notification_sender_email,
            sender_name=settings.notification_sender_name,
            use_tls=settings.notification_smtp_use_tls,
        )
    return LogNotificationProvider()


__all__ = ["build_notification_provider"]
