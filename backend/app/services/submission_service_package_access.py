"""
Breadcrumbs: backend > app > services > submission service package access
Purpose: Apply authorization and display helpers to enriched submission packages and lifecycle actions.
Public contract: Exports submission package access helpers used by submission-service read and lifecycle flows.
"""
from __future__ import annotations

from fastapi import HTTPException

from ..domain.constants import (
    SUBMISSION_ACTION_ACCEPTED_BY_STATE,
    SUBMISSION_ACTION_CLOSE,
    SUBMISSION_ACTION_EXTENSION_APPROVED,
    SUBMISSION_ACTION_EXTENSION_REQUESTED,
    SUBMISSION_ACTION_RESUBMISSION_CREATED,
    SUBMISSION_ACTION_RETURNED_BY_STATE,
    SUBMISSION_ACTION_SANCTION_RECORDED,
    SUBMISSION_ACTION_SUBMITTED_TO_STATE,
)
from ..lib.auth import ActorContext
from .submission_enrichment import build_pending_approval_items
from .submission_service_package_builders import enrich_submission_detail


# Section: access helpers

def pending_approval_items_from_packages(
    service,
    packages: list[dict[str, object]],
    actor: ActorContext,
) -> list[dict[str, object]]:
    return build_pending_approval_items(
        packages=packages,
        can_access_submission_approval=lambda submission, approval_assignment: (
            service.authorization_service.can_access_submission_approval(
                actor,
                submission,
                approval_assignment,
            )
        ),
    )


def visible_submission_packages(
    service,
    packages: list[dict[str, object]],
    actor: ActorContext,
) -> list[dict[str, object]]:
    return [
        package
        for package in packages
        if service.authorization_service.can_access_submission(
            actor,
            package["submission"],
            approval_assignments=package.get("approval_assignments"),
        )
    ]


def require_visible_submission_record(
    service,
    submission_id: str,
    actor: ActorContext,
) -> dict[str, object]:
    detail = service.repository.get_submission_detail(submission_id, user_token=actor.user_token)
    if not detail:
        raise HTTPException(status_code=404, detail="Submission not found")
    enriched = enrich_submission_detail(service, detail, user_token=actor.user_token)
    service.authorization_service.ensure_submission_visible(
        actor,
        enriched["submission"],
        approval_assignments=enriched.get("approval_assignments"),
    )
    return enriched["submission"]


# Section: lifecycle labels

def submission_action_title(action: str) -> str:
    return {
        SUBMISSION_ACTION_EXTENSION_REQUESTED: "Extension Requested",
        SUBMISSION_ACTION_EXTENSION_APPROVED: "Extension Approved",
        SUBMISSION_ACTION_SUBMITTED_TO_STATE: "Submitted to State",
        SUBMISSION_ACTION_RETURNED_BY_STATE: "Returned by State",
        SUBMISSION_ACTION_ACCEPTED_BY_STATE: "Accepted by State",
        SUBMISSION_ACTION_RESUBMISSION_CREATED: "Resubmission Created",
        SUBMISSION_ACTION_SANCTION_RECORDED: "Sanction Recorded",
        SUBMISSION_ACTION_CLOSE: "Submission Closed",
    }.get(action, action.replace("_", " ").title())


__all__ = [
    "pending_approval_items_from_packages",
    "require_visible_submission_record",
    "submission_action_title",
    "visible_submission_packages",
]
