# Breadcrumbs: backend > app > services > authorization guards
# Purpose: Hold HTTP-facing authorization guard checks outside the actor-resolution coordinator.
# Public contract: Exports pure guard helpers used by AuthorizationService and other backend services.
from __future__ import annotations

from typing import Any

from fastapi import HTTPException

from ..domain.constants import ROLE_ADMIN, ROLE_ANALYST, ROLE_MANAGER
from ..lib.auth import ActorContext
from .authorization_access import (
    can_access_export_download,
    can_access_submission,
    can_access_submission_approval,
    can_take_submission_action,
    role_label,
)


# Section: HTTP authorization guards

def ensure_authenticated_user(actor: ActorContext) -> None:
    if actor.auth_mode != "user":
        raise HTTPException(status_code=401, detail="Databricks login is required for this route")


def ensure_access_granted(actor: ActorContext) -> None:
    ensure_authenticated_user(actor)
    if not actor.access_granted:
        raise HTTPException(status_code=403, detail="RRLMS access has not been granted for this actor")


def ensure_minimum_role(
    actor: ActorContext,
    minimum_role: str,
    *,
    detail: str | None = None,
) -> None:
    ensure_access_granted(actor)
    if not actor.has_role(minimum_role):
        raise HTTPException(status_code=403, detail=detail or f"{role_label(minimum_role)} role is required for this action")


def ensure_admin(actor: ActorContext) -> None:
    ensure_minimum_role(actor, ROLE_ADMIN, detail="Admin role is required for this action")


def ensure_export_access(actor: ActorContext) -> None:
    ensure_minimum_role(actor, ROLE_MANAGER, detail="Analytics export access is not permitted for this actor")


def ensure_export_download_access(actor: ActorContext, export_job: dict[str, Any]) -> None:
    ensure_access_granted(actor)
    if not can_access_export_download(actor, export_job):
        raise HTTPException(status_code=403, detail="Export download access is not permitted for this actor")


def ensure_submission_visible(
    actor: ActorContext,
    submission: dict[str, Any],
    *,
    approval_assignments: list[dict[str, Any]] | None = None,
    minimum_role: str = ROLE_ANALYST,
) -> None:
    if not can_access_submission(
        actor,
        submission,
        approval_assignments=approval_assignments,
        minimum_role=minimum_role,
    ):
        raise HTTPException(status_code=403, detail="Submission access is not permitted for this actor")


def ensure_submission_approval_access(
    actor: ActorContext,
    submission: dict[str, Any],
    approval_assignment: dict[str, Any],
    *,
    override_roles: tuple[str, ...] = (ROLE_ADMIN,),
) -> None:
    if not can_access_submission_approval(
        actor,
        submission,
        approval_assignment,
        override_roles=override_roles,
    ):
        raise HTTPException(status_code=403, detail="Approval access is not permitted for this actor")


def ensure_submission_action_access(
    actor: ActorContext,
    submission: dict[str, Any],
    *,
    minimum_role: str = ROLE_MANAGER,
) -> None:
    ensure_access_granted(actor)
    if not can_take_submission_action(actor, submission, minimum_role=minimum_role):
        raise HTTPException(status_code=403, detail="Submission action is not permitted for this actor")
