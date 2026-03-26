# Breadcrumbs: backend > app > services > approval runtime action policy
# Purpose: Centralize override-aware approval action checks and metadata shaping for native assignment mutations.
# Public contract: Exports shared helpers used by approval action, delegation, escalation, and reassignment flows.
from __future__ import annotations

from typing import Any

from fastapi import HTTPException

from ..domain.constants import APPROVAL_ACTION_MODE_NONE, APPROVAL_ACTION_MODE_OVERRIDE


# Section: override-aware action helpers

def resolve_action_mode(service, submission: dict[str, Any], assignment: dict[str, Any], actor) -> str:
    return service.authorization_service.submission_approval_action_mode(
        actor,
        submission,
        assignment,
    )


def ensure_action_mode(
    service,
    submission: dict[str, Any],
    assignment: dict[str, Any],
    actor,
    *,
    is_actionable_assignment,
    inactive_detail: str,
) -> str:
    action_mode = resolve_action_mode(service, submission, assignment, actor)
    if action_mode == APPROVAL_ACTION_MODE_NONE:
        raise HTTPException(status_code=403, detail="Approval access is not permitted for this actor")
    if action_mode != APPROVAL_ACTION_MODE_OVERRIDE and not is_actionable_assignment(assignment):
        raise HTTPException(status_code=409, detail=inactive_detail)
    return action_mode


def require_override_reason(payload: dict[str, Any], *, action_mode: str) -> str:
    reason = str(payload.get("override_reason") or "").strip()
    if action_mode == APPROVAL_ACTION_MODE_OVERRIDE and not reason:
        raise HTTPException(
            status_code=422,
            detail="Override reason is required for approval overrides",
        )
    return reason


def build_action_metadata(
    service,
    actor,
    assignment: dict[str, Any],
    *,
    action_mode: str,
    override_reason: str,
    metadata: dict[str, Any] | None = None,
) -> dict[str, Any]:
    payload_metadata = dict(metadata or {})
    if action_mode != APPROVAL_ACTION_MODE_OVERRIDE:
        return payload_metadata
    payload_metadata.update(
        {
            "override_mode": True,
            "override_reason": override_reason,
            "override_actor_role": actor.actor_role,
            "override_assignment_status": assignment.get("status"),
            "override_allowed_roles": list(
                service.authorization_service.approval_override_roles(
                    user_token=actor.user_token,
                )
            ),
        }
    )
    return payload_metadata

