# Breadcrumbs: backend > app > services > authorization access
# Purpose: Hold permission checks for exports, submissions, and approvals as pure service helpers.
# Public contract: Exports authorization predicates shared by the authorization service.
from __future__ import annotations

from typing import Any

from ..domain.constants import APPROVAL_PENDING, ROLE_ADMIN, ROLE_MANAGER
from ..lib.auth import ActorContext


def can_access_export_download(actor: ActorContext, export_job: dict[str, Any]) -> bool:
    if actor.has_role(ROLE_ADMIN):
        return True
    owner_email = str(export_job.get("requested_by_actor_email") or "").strip().lower()
    return bool(owner_email and actor.actor_email.strip().lower() == owner_email)


def can_access_submission(
    actor: ActorContext,
    submission: dict[str, Any],
    *,
    approval_steps: list[dict[str, Any]] | None = None,
    minimum_role: str,
) -> bool:
    if not actor.access_granted:
        return False
    if actor.has_role(ROLE_ADMIN):
        return True
    if actor.allows(
        lob=submission.get("lob"),
        state=submission.get("state"),
        submission_state=submission.get("workflow_state"),
        minimum_role=minimum_role,
    ):
        return True
    if _is_submission_owner(actor, submission):
        return True
    return _is_pending_approver(actor, approval_steps or [])


def can_access_submission_approval(
    actor: ActorContext,
    submission: dict[str, Any],
    approval: dict[str, Any],
) -> bool:
    if not actor.access_granted:
        return False
    if actor.has_role(ROLE_ADMIN):
        return True

    approver_candidates = {
        str(approval.get("approver_name") or "").strip().lower(),
        str(approval.get("approver_role") or "").strip().upper(),
    }
    if actor.actor_name.strip().lower() in approver_candidates:
        return True
    if actor.actor_email.strip().lower() in approver_candidates:
        return True
    return actor.actor_role.strip().upper() in approver_candidates and actor.allows(
        lob=submission.get("lob"),
        state=submission.get("state"),
        submission_state=submission.get("workflow_state"),
        minimum_role=ROLE_MANAGER,
    )


def can_take_submission_action(
    actor: ActorContext,
    submission: dict[str, Any],
    *,
    minimum_role: str,
) -> bool:
    if actor.has_role(ROLE_ADMIN):
        return True
    return actor.allows(
        lob=submission.get("lob"),
        state=submission.get("state"),
        submission_state=submission.get("workflow_state"),
        minimum_role=minimum_role,
    )


def role_label(role: str) -> str:
    return role.replace("_", " ").title()


def _is_submission_owner(actor: ActorContext, submission: dict[str, Any]) -> bool:
    candidate_names = {
        str(submission.get("assigned_analyst") or "").strip().lower(),
        str(submission.get("current_owner_name") or "").strip().lower(),
    }
    candidate_names.discard("")
    actor_name = actor.actor_name.strip().lower()
    actor_email = actor.actor_email.strip().lower()
    return bool(
        (actor_name and actor_name in candidate_names)
        or (actor_email and actor_email in candidate_names)
    )


def _is_pending_approver(
    actor: ActorContext,
    approval_steps: list[dict[str, Any]],
) -> bool:
    actor_name = actor.actor_name.strip().lower()
    actor_email = actor.actor_email.strip().lower()
    for approval in approval_steps:
        is_current = bool(approval.get("is_current_step"))
        is_pending = str(approval.get("status") or "") == APPROVAL_PENDING
        if not (is_current or is_pending):
            continue
        approver_candidates = {
            str(approval.get("approver_name") or "").strip().lower(),
            str(approval.get("approver_email") or "").strip().lower(),
        }
        approver_candidates.discard("")
        if actor_name and actor_name in approver_candidates:
            return True
        if actor_email and actor_email in approver_candidates:
            return True
    return False
