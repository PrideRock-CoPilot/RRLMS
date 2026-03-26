# Breadcrumbs: backend > app > services > approval runtime submission sync
# Purpose: Keep approval-runtime submission sync, follow-on assignment creation, and notification payload helpers out of the main service facade.
# Public contract: Exports native approval-runtime sync helpers used by command handlers and automation flows.
from __future__ import annotations

from .approval_runtime_submission_notifications import (
    activate_assignments,
    create_follow_on_assignments,
    notification_context,
    submission_detail,
)
from .approval_runtime_submission_resolution import (
    apply_group_resolution as apply_group_resolution_impl,
    sync_submission_after_group_resolution as sync_submission_after_group_resolution_impl,
)


# Section: approval-runtime submission sync helpers

def apply_group_resolution(
    service,
    submission: dict[str, object],
    group_id: str,
    actor,
) -> dict[str, object]:
    return apply_group_resolution_impl(
        service,
        submission,
        group_id,
        actor,
        activate_assignments=activate_assignments,
        submission_detail=submission_detail,
        sync_submission_after_group_resolution=sync_submission_after_group_resolution,
    )


def sync_submission_after_group_resolution(
    service,
    submission: dict[str, object],
    actor,
) -> None:
    sync_submission_after_group_resolution_impl(service, submission, actor)


__all__ = [
    "activate_assignments",
    "apply_group_resolution",
    "create_follow_on_assignments",
    "notification_context",
    "submission_detail",
    "sync_submission_after_group_resolution",
]
