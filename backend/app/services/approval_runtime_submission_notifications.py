# Breadcrumbs: backend > app > services > approval runtime submission notifications
# Purpose: Isolate approval notification payloads and follow-on assignment activation from the submission sync facade.
# Public contract: Exports notification and follow-on assignment helpers used by approval runtime commands and submission sync.
from __future__ import annotations

from uuid import uuid4

from ..domain.constants import (
    APPROVAL_ACTION_ASSIGNMENT_ACTIVATED,
    APPROVAL_ASSIGNMENT_ACTIVE,
    NOTIFICATION_TRIGGER_APPROVAL_NEEDED,
)
from ..repositories.base import utc_now_iso


# Section: notification and follow-on helpers

def notification_context(
    submission: dict[str, object],
    assignment: dict[str, object],
    *,
    action_type: str | None = None,
) -> dict[str, object]:
    return {
        "report_name": submission.get("report_name"),
        "submission_id": submission.get("submission_id"),
        "approval_step": assignment.get("workflow_step_name"),
        "assignee_name": assignment.get("assignee_name"),
        "due_at": assignment.get("due_at"),
        "action_type": action_type,
    }


def submission_detail(service, submission_id: str, actor) -> dict[str, object]:
    from .submission_service_reads import get_submission_detail

    return get_submission_detail(service, submission_id, actor)


def activate_assignments(
    service,
    submission: dict[str, object],
    group: dict[str, object],
    assignments: list[dict[str, object]],
    actor,
) -> None:
    for assignment in assignments:
        if assignment.get("status") != APPROVAL_ASSIGNMENT_ACTIVE or not assignment.get("activated_at"):
            assignment["status"] = APPROVAL_ASSIGNMENT_ACTIVE
            assignment["activated_at"] = assignment.get("activated_at") or utc_now_iso()
            service.repository.save_approval_assignment(assignment, actor)
        service.repository.add_approval_action(
            {
                "submission_id": submission["id"],
                "group_id": group["id"],
                "assignment_id": assignment["id"],
                "action_type": APPROVAL_ACTION_ASSIGNMENT_ACTIVATED,
                "metadata_json": {},
            },
            actor,
        )
        service.notification_service.queue_events(
            trigger_event=NOTIFICATION_TRIGGER_APPROVAL_NEEDED,
            entity_type="approval_assignment",
            entity_id=assignment["id"],
            actor=actor,
            context=notification_context(submission, assignment),
        )


def create_follow_on_assignments(
    service,
    submission_id: str,
    group: dict[str, object],
    source_assignment: dict[str, object],
    targets: list[dict[str, object]],
    actor,
    *,
    source_label: str,
) -> None:
    submission = service.repository.get_submission_instance(
        submission_id,
        user_token=actor.user_token,
    ) or {"id": submission_id}
    existing_assignments = [
        item
        for item in service.repository.list_submission_approval_assignments(
            submission_id,
            user_token=actor.user_token,
        )
        if item["group_id"] == group["id"]
    ]
    next_order = max(
        [int(item.get("assignment_order") or 0) for item in existing_assignments],
        default=0,
    )
    for offset, target in enumerate(targets, start=1):
        record = {
            "id": f"apasg-{uuid4().hex[:10]}",
            "group_id": group["id"],
            "submission_id": submission_id,
            "workflow_step_order": group["workflow_step_order"],
            "workflow_step_name": group["workflow_step_name"],
            "assignment_order": next_order + offset,
            "assignee_name": target.get("name") or "",
            "assignee_email": target.get("email"),
            "assignee_role": target.get("role") or "",
            "assignee_type": target.get("type") or "USER",
            "assignment_target_json": target,
            "is_primary": 0,
            "status": APPROVAL_ASSIGNMENT_ACTIVE,
            "due_at": source_assignment.get("due_at"),
            "activated_at": utc_now_iso(),
            "delegated_from_assignment_id": source_assignment["id"],
            "delegate_targets_json": [],
            "escalated_to_json": [],
            "metadata_json": {
                "send_email": True,
                "created_from": source_label,
            },
            "review_template_id": source_assignment.get("review_template_id"),
            "review_link_token_id": None,
            "is_active": 1,
        }
        next_assignment = service.repository.create_approval_assignment(record, actor)
        activate_assignments(service, submission, group, [next_assignment], actor)
