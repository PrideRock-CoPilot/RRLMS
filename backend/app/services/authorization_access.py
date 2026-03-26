# Breadcrumbs: backend > app > services > authorization access
# Purpose: Hold permission checks for exports, submissions, and approvals as pure service helpers.
# Public contract: Exports authorization predicates shared by the authorization service.
from __future__ import annotations

from typing import Any

from ..domain.constants import (
    APPROVAL_ACTION_MODE_DIRECT,
    APPROVAL_ACTION_MODE_NONE,
    APPROVAL_ACTION_MODE_OVERRIDE,
    ROLE_ADMIN,
    ROLE_MANAGER,
)
from ..lib.auth import ActorContext
from .approval_runtime_projection import assignment_actor_candidates, is_unresolved_assignment


# Section: authorization access helpers

def can_access_export_download(actor: ActorContext, export_job: dict[str, Any]) -> bool:
    if actor.has_role(ROLE_ADMIN):
        return True
    owner_email = str(export_job.get("requested_by_actor_email") or "").strip().lower()
    return bool(owner_email and actor.actor_email.strip().lower() == owner_email)


def can_access_submission(
    actor: ActorContext,
    submission: dict[str, Any],
    *,
    approval_assignments: list[dict[str, Any]] | None = None,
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
    return _is_pending_approver(actor, approval_assignments or [])


def can_access_submission_approval(
    actor: ActorContext,
    submission: dict[str, Any],
    approval_assignment: dict[str, Any],
    *,
    override_roles: tuple[str, ...] = (ROLE_ADMIN,),
) -> bool:
    if not actor.access_granted:
        return False
    if _matches_assignment_actor(actor, submission, approval_assignment):
        return True
    return can_override_submission_approval(actor, override_roles=override_roles)


def submission_approval_action_mode(
    actor: ActorContext,
    submission: dict[str, Any],
    approval_assignment: dict[str, Any],
    *,
    override_roles: tuple[str, ...] = (ROLE_ADMIN,),
) -> str:
    if not actor.access_granted:
        return APPROVAL_ACTION_MODE_NONE
    if is_unresolved_assignment(approval_assignment) and _matches_assignment_actor(
        actor,
        submission,
        approval_assignment,
    ):
        return APPROVAL_ACTION_MODE_DIRECT
    if can_override_submission_approval(actor, override_roles=override_roles):
        return APPROVAL_ACTION_MODE_OVERRIDE
    return APPROVAL_ACTION_MODE_NONE


def can_override_submission_approval(
    actor: ActorContext,
    *,
    override_roles: tuple[str, ...] = (ROLE_ADMIN,),
) -> bool:
    if not actor.access_granted:
        return False
    return any(actor.has_role(role) for role in override_roles if role)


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


def _matches_assignment_actor(
    actor: ActorContext,
    submission: dict[str, Any],
    approval_assignment: dict[str, Any],
) -> bool:
    text_candidates, role_candidates = assignment_actor_candidates(approval_assignment)
    actor_name = actor.actor_name.strip().lower()
    actor_email = actor.actor_email.strip().lower()
    actor_role = actor.actor_role.strip().upper()
    if actor_name and actor_name in text_candidates:
        return True
    if actor_email and actor_email in text_candidates:
        return True
    return actor_role in role_candidates and actor.allows(
        lob=submission.get("lob"),
        state=submission.get("state"),
        submission_state=submission.get("workflow_state"),
        minimum_role=ROLE_MANAGER,
    )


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
    approval_assignments: list[dict[str, Any]],
) -> bool:
    actor_name = actor.actor_name.strip().lower()
    actor_email = actor.actor_email.strip().lower()
    for assignment in approval_assignments:
        if not is_unresolved_assignment(assignment):
            continue
        text_candidates, _ = assignment_actor_candidates(assignment)
        if actor_name and actor_name in text_candidates:
            return True
        if actor_email and actor_email in text_candidates:
            return True
    return False
