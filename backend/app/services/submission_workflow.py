"""
Breadcrumbs: backend > app > services > submission workflow
Purpose: Progress submission workflow steps without letting orchestration code bypass repository boundaries.
Public contract: Exports workflow progression helpers used by submission services after task or approval completion.
"""
from __future__ import annotations

from ..domain.constants import (
    TASK_STATUS_CANCELLED,
    TASK_STATUS_COMPLETED,
    WORKFLOW_ANALYST_PRODUCTION,
    WORKFLOW_BUSINESS_OWNER_REVIEW,
    WORKFLOW_PLAN_APPROVAL,
    WORKFLOW_REGULATORY_REVIEW,
)
from ..lib.auth import ActorContext
from .submission_record_builders import build_workflow_task_record
from .submission_timeline import parse_date


WORKFLOW_SEQUENCE = (
    WORKFLOW_ANALYST_PRODUCTION,
    WORKFLOW_REGULATORY_REVIEW,
    WORKFLOW_BUSINESS_OWNER_REVIEW,
    WORKFLOW_PLAN_APPROVAL,
)


# Section: workflow progression

def workflow_state_for_step(step_order: int) -> str:
    index = max(0, min(step_order - 1, len(WORKFLOW_SEQUENCE) - 1))
    return WORKFLOW_SEQUENCE[index]


def progress_workflow(
    *,
    service,
    submission_id: str,
    completed_step_order: int,
    actor: ActorContext,
) -> None:
    submission = service.repository.get_submission_instance(
        submission_id,
        user_token=actor.user_token,
    )
    if not submission:
        return

    report_id = submission.get("report_id")
    if not report_id:
        return

    editor = service.repository.get_report_editor(report_id, user_token=actor.user_token)
    if not editor:
        return

    workflow_steps = editor.get("workflow_steps", [])
    if not workflow_steps:
        return

    existing_tasks = service.repository.list_submission_tasks(
        submission_id,
        user_token=actor.user_token,
    )
    existing_groups = service.repository.list_submission_approval_groups(
        submission_id,
        user_token=actor.user_token,
    )

    completed_steps = set()
    for task in existing_tasks:
        if task.get("status") in {TASK_STATUS_COMPLETED, TASK_STATUS_CANCELLED}:
            completed_steps.add(task.get("step_order"))
    for group in existing_groups:
        if group.get("status") == "APPROVED":
            completed_steps.add(group.get("workflow_step_order"))

    instantiated_steps = set()
    for task in existing_tasks:
        instantiated_steps.add(task.get("step_order"))
    for group in existing_groups:
        instantiated_steps.add(group.get("workflow_step_order"))

    candidates = [step for step in workflow_steps if step.get("depends_on_step") == completed_step_order]
    due_to_state = parse_date(submission["due_to_state"])

    for step in candidates:
        step_order = step.get("step_order")
        if step_order in instantiated_steps:
            continue

        depends_on = step.get("depends_on_step")
        if depends_on and depends_on not in completed_steps:
            continue

        step_type = step.get("step_type")
        if step_type in ("TASK", "AUTO_ACTION"):
            task_record = build_workflow_task_record(
                submission_id=submission_id,
                step={**step, "due_to_state": due_to_state},
                default_assignee=submission.get("assigned_analyst", ""),
            )
            service.repository.save_submission_task_record(
                task_record,
                user_token=actor.user_token,
            )
            service.repository.add_submission_activity(
                submission_id,
                "Task Created",
                actor.actor_name,
                f"Workflow auto-created task: {step.get('step_name')}",
                user_token=actor.user_token,
            )

            if task_record["status"] == TASK_STATUS_COMPLETED:
                completed_steps.add(step_order)
                instantiated_steps.add(step_order)
                progress_workflow(
                    service=service,
                    submission_id=submission_id,
                    completed_step_order=step_order,
                    actor=actor,
                )
            else:
                instantiated_steps.add(step_order)
            continue

        if step_type == "APPROVAL":
            approval_runtime = getattr(service, "approval_runtime", service)
            approval_runtime.instantiate_workflow_step(submission, step, actor)
            service.repository.add_submission_activity(
                submission_id,
                "Approval Group Created",
                actor.actor_name,
                f"Workflow auto-created approval: {step.get('step_name')}",
                user_token=actor.user_token,
            )
            instantiated_steps.add(step_order)
