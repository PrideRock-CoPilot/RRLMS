# Breadcrumbs: backend > app > services > approval runtime command context
# Purpose: Load submission, assignment, and group context for approval-runtime command handlers.
# Public contract: Exports focused context helpers used by approval-runtime command modules.
from __future__ import annotations


# Section: approval-runtime command context

def load_action_context(service, submission_id: str, assignment_id: str, actor):
    submission = service.repository.get_submission_instance(
        submission_id,
        user_token=actor.user_token,
    )
    assignment = service.repository.get_approval_assignment(
        assignment_id,
        user_token=actor.user_token,
    )
    if not submission or not assignment or assignment["submission_id"] != submission_id:
        return None, None, []
    assignments = service.repository.list_submission_approval_assignments(
        submission_id,
        user_token=actor.user_token,
    )
    service.authorization_service.ensure_submission_visible(
        actor,
        submission,
        approval_assignments=assignments,
    )
    service.authorization_service.ensure_submission_approval_access(
        actor,
        submission,
        assignment,
    )
    return submission, assignment, assignments


def load_group(service, submission_id: str, assignment: dict | None, actor):
    if not assignment:
        return None
    return next(
        (
            item
            for item in service.repository.list_submission_approval_groups(
                submission_id,
                user_token=actor.user_token,
            )
            if item["id"] == assignment["group_id"]
        ),
        None,
    )
