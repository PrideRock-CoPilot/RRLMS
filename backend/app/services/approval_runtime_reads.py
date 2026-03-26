# Breadcrumbs: backend > app > services > approval runtime reads
# Purpose: Keep native approval-runtime inbox and history reads out of the stable service facade.
# Public contract: Exports approval-runtime read helpers used by ApprovalRuntimeService and adjacent workflow services.
from __future__ import annotations

from .approval_runtime_projection import (
    build_pending_assignment_item,
    find_group_for_assignment,
    is_actionable_assignment,
)


# Section: approval-runtime read helpers

def list_pending_assignments(service, actor) -> list[dict[str, object]]:
    assignments = service.repository.list_open_approval_assignments(
        user_token=actor.user_token,
    )
    lookup = {
        row["id"]: row
        for row in service.repository.list_submission_lookup(user_token=actor.user_token)
    }
    groups_by_submission: dict[str, list[dict[str, object]]] = {}
    items: list[dict[str, object]] = []
    for assignment in assignments:
        submission = lookup.get(assignment["submission_id"])
        if not submission or not is_actionable_assignment(assignment):
            continue
        if not service.authorization_service.can_access_submission_approval(
            actor,
            submission,
            assignment,
        ):
            continue
        groups = groups_by_submission.setdefault(
            assignment["submission_id"],
            service.repository.list_submission_approval_groups(
                assignment["submission_id"],
                user_token=actor.user_token,
            ),
        )
        items.append(
            build_pending_assignment_item(
                submission,
                assignment,
                find_group_for_assignment(groups, assignment),
            )
        )
    return sorted(
        items,
        key=lambda item: item.get("due_at") or item["submission_due_to_state"],
    )


def assignment_history(service, submission_id: str, assignment_id: str, actor) -> list[dict[str, object]]:
    submission = service.repository.get_submission_instance(
        submission_id,
        user_token=actor.user_token,
    )
    assignment = service.repository.get_approval_assignment(
        assignment_id,
        user_token=actor.user_token,
    )
    if not submission or not assignment or assignment["submission_id"] != submission_id:
        from fastapi import HTTPException

        raise HTTPException(status_code=404, detail="Approval assignment not found")
    service.authorization_service.ensure_submission_visible(
        actor,
        submission,
        approval_assignments=[assignment],
    )
    service.authorization_service.ensure_submission_approval_access(
        actor,
        submission,
        assignment,
    )
    return service.repository.list_assignment_approval_actions(
        assignment_id,
        user_token=actor.user_token,
    )


__all__ = ["assignment_history", "list_pending_assignments"]
