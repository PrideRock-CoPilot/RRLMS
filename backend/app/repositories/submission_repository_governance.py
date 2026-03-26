# Breadcrumbs: backend > app > repositories > submission repository governance
# Purpose: Hold governance-oriented submission repository facade methods outside the top-level submissions mixin.
# Public contract: Exports SubmissionRepositoryGovernanceMixin with submission governance read and mutation entrypoints.
from __future__ import annotations

from typing import Any

from ..lib.auth import ActorContext
from .submission_governance_mutations import (
    add_submission_attestation,
    add_submission_corrective_action,
    add_submission_evidence,
    add_submission_external_event,
    update_submission_attestation,
    update_submission_corrective_action,
)
from .submission_governance_queries import (
    get_submission_attestation,
    get_submission_corrective_action,
    get_submission_external_event,
    list_active_submission_attestations,
    list_active_submission_corrective_actions,
    list_submission_attestations,
    list_submission_corrective_actions,
    list_submission_evidence,
    list_submission_external_events,
)


# Section: governance submission repository facade

class SubmissionRepositoryGovernanceMixin:
    def list_submission_attestations(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_submission_attestations(self, submission_id, user_token=user_token)

    def get_submission_attestation(
        self,
        submission_id: str,
        attestation_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return get_submission_attestation(self, submission_id, attestation_id, user_token=user_token)

    def list_active_submission_attestations(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_active_submission_attestations(self, user_token=user_token)

    def add_submission_attestation(
        self,
        submission_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any]:
        return add_submission_attestation(self, submission_id, payload, actor)

    def update_submission_attestation(
        self,
        submission_id: str,
        attestation_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return update_submission_attestation(self, submission_id, attestation_id, payload, actor)

    def list_submission_external_events(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_submission_external_events(self, submission_id, user_token=user_token)

    def get_submission_external_event(
        self,
        submission_id: str,
        event_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return get_submission_external_event(self, submission_id, event_id, user_token=user_token)

    def add_submission_external_event(
        self,
        submission_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any]:
        return add_submission_external_event(self, submission_id, payload, actor)

    def list_submission_evidence(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_submission_evidence(self, submission_id, user_token=user_token)

    def add_submission_evidence(
        self,
        submission_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any]:
        return add_submission_evidence(self, submission_id, payload, actor)

    def list_submission_corrective_actions(
        self,
        submission_id: str,
        *,
        user_token: str | None = None,
    ) -> list[dict[str, Any]]:
        return list_submission_corrective_actions(self, submission_id, user_token=user_token)

    def get_submission_corrective_action(
        self,
        submission_id: str,
        corrective_action_id: str,
        *,
        user_token: str | None = None,
    ) -> dict[str, Any] | None:
        return get_submission_corrective_action(self, submission_id, corrective_action_id, user_token=user_token)

    def list_active_submission_corrective_actions(self, *, user_token: str | None = None) -> list[dict[str, Any]]:
        return list_active_submission_corrective_actions(self, user_token=user_token)

    def add_submission_corrective_action(
        self,
        submission_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any]:
        return add_submission_corrective_action(self, submission_id, payload, actor)

    def update_submission_corrective_action(
        self,
        submission_id: str,
        corrective_action_id: str,
        payload: dict[str, Any],
        actor: ActorContext,
    ) -> dict[str, Any] | None:
        return update_submission_corrective_action(self, submission_id, corrective_action_id, payload, actor)
