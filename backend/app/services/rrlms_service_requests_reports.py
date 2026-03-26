# Breadcrumbs: backend > app > services > rrlms service requests reports
# Purpose: Hold request and report facade methods outside the main RrlmsService coordinator.
# Public contract: Exports RrlmsServiceRequestsReportsMixin mixed into RrlmsService to preserve its public request and report API.
from __future__ import annotations

from typing import Any

from ..lib.auth import ActorContext


# Section: request and report facade methods

class RrlmsServiceRequestsReportsMixin:
    def get_dashboard(self, actor: ActorContext) -> dict[str, Any]:
        return self.submissions.get_dashboard(actor)

    def get_request_form_config(self, actor: ActorContext) -> dict[str, Any]:
        return self.requests.get_form_config(actor)

    def list_adhoc_requests(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.requests.list_adhoc_requests(actor)

    def get_adhoc_request_detail(self, request_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.requests.get_adhoc_request_detail(request_id, actor)

    def create_adhoc_request(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.requests.create_adhoc_request(payload, actor)

    def apply_adhoc_request_action(
        self,
        request_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return self.requests.apply_adhoc_request_action(request_id, payload, actor)

    def add_adhoc_request_correspondence(
        self,
        request_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return self.requests.add_adhoc_request_correspondence(request_id, payload, actor)

    def list_report_change_requests(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.requests.list_report_change_requests(actor)

    def get_report_change_request_detail(self, request_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.requests.get_report_change_request_detail(request_id, actor)

    def create_report_change_request(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return self.requests.create_report_change_request(payload, actor)

    def apply_report_change_request_action(
        self,
        request_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return self.requests.apply_report_change_request_action(request_id, payload, actor)

    def add_report_change_request_correspondence(
        self,
        request_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return self.requests.add_report_change_request_correspondence(request_id, payload, actor)

    def list_reports(self, actor: ActorContext) -> list[dict[str, Any]]:
        return self.catalog.list_reports(actor)

    def get_report(self, report_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.catalog.get_report(report_id, actor)

    def get_report_editor(self, report_id: str, actor: ActorContext) -> dict[str, Any] | None:
        return self.catalog.get_report_editor(report_id, actor)

    def save_report(self, payload: dict[str, Any], actor: ActorContext, report_id: str | None = None) -> dict[str, Any]:
        return self.catalog.save_report(payload, actor, report_id=report_id)

    def set_report_active(self, report_id: str, active: bool, actor: ActorContext) -> dict[str, Any] | None:
        return self.catalog.set_report_active(report_id, active, actor)
