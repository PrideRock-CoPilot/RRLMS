# Breadcrumbs: backend > app > services > catalog service
# Purpose: Implement the catalog service service behavior for the backend domain layer.
# Public contract: Exports the module surface used by adjacent features and callers.
from __future__ import annotations

from typing import Any

from ..lib.auth import ActorContext
from ..lib.url_validation import validate_email_template_payload, validate_storage_link_url
from ..repositories.rrlms_repository import RrlmsRepository


class CatalogService:
    def __init__(self, repository: RrlmsRepository):
        self.repository = repository

    def list_reports(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.repository.list_reports(user_token=actor.user_token)

    def get_report(self, report_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.repository.get_report(report_id, user_token=actor.user_token)

    def get_report_editor(self, report_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.repository.get_report_editor(report_id, user_token=actor.user_token)

    def save_report(
        self,
        payload: dict[str, Any],
        actor: ActorContext,
        report_id: str | None = None,
    ) -> dict[str, Any]:
        for link in payload.get("storage_links") or []:
            if not isinstance(link, dict):
                continue
            link_url = link.get("link_url") or link.get("linkUrl")
            if link_url:
                validate_storage_link_url(str(link_url))

        email_template = payload.get("email_template")
        if isinstance(email_template, dict):
            validate_email_template_payload(email_template)

        return self.repository.save_report(payload, actor, report_id=report_id)

    def set_report_active(
        self,
        report_id: str,
        active: bool,
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return self.repository.set_report_active(report_id, active, actor)
