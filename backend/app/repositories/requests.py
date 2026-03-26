# Breadcrumbs: backend > app > repositories > requests
# Purpose: Provide the request-intake repository facade for ad hoc requests, report change requests, and correspondence.
# Public contract: Exports RequestRepositoryMixin used by the composed repository facade.
from __future__ import annotations

from typing import Any

from ..lib.auth import ActorContext
from .request_mutations import (
    add_request_correspondence,
    apply_adhoc_request_action,
    apply_report_change_request_action,
    create_adhoc_request,
    create_report_change_request,
)
from .request_queries import (
    get_adhoc_request,
    get_report_change_request,
    list_adhoc_requests,
    list_report_change_requests,
    list_request_correspondence,
)


class RequestRepositoryMixin:
    def list_adhoc_requests(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_adhoc_requests(self, user_token=user_token)

    def get_adhoc_request(
        self,
        request_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return get_adhoc_request(self, request_id, user_token=user_token)

    def create_adhoc_request(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return create_adhoc_request(self, payload, actor)

    def apply_adhoc_request_action(
        self,
        request_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return apply_adhoc_request_action(self, request_id, payload, actor)

    def list_report_change_requests(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_report_change_requests(self, user_token=user_token)

    def get_report_change_request(
        self,
        request_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return get_report_change_request(self, request_id, user_token=user_token)

    def create_report_change_request(self, payload: dict[str, Any], actor: ActorContext) -> dict[str, Any]:
        return create_report_change_request(self, payload, actor)

    def apply_report_change_request_action(
        self,
        request_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return apply_report_change_request_action(self, request_id, payload, actor)

    def list_request_correspondence(
        self,
        parent_entity_type: str,
        parent_entity_id: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_request_correspondence(
            self,
            parent_entity_type,
            parent_entity_id,
            user_token=user_token,
        )

    def add_request_correspondence(
        self,
        parent_entity_type: str,
        parent_entity_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any]:
        return add_request_correspondence(
            self,
            parent_entity_type,
            parent_entity_id,
            payload,
            actor,
        )


__all__ = ["RequestRepositoryMixin"]
