"""
Breadcrumbs: backend > app > services > approval runtime backfill
Purpose: Backfill legacy report approval definitions and flat submission approvals into the native approval runtime.
Public contract: Exports scan and apply helpers used by the one-time approval runtime cutover script.
"""
from __future__ import annotations

from typing import Any

from ..repositories.base import utc_now_iso
from .approval_runtime_backfill_helpers import (
    matching_legacy_approval,
    native_state_from_legacy_approval,
    workflow_steps_from_approval_path,
)
from .approval_runtime_models import (
    build_assignment_records,
    build_effective_policy,
    build_group_record,
)


# Section: approval runtime backfill orchestration

def backfill_report_definitions(service, actor, *, apply: bool) -> dict[str, int]:
    changed = 0
    scanned = 0
    for report in service.repository.list_reports(user_token=actor.user_token):
        editor = service.repository.get_report_editor(report["id"], user_token=actor.user_token)
        if not editor:
            continue
        scanned += 1
        if editor.get("workflow_steps") or not editor.get("approval_path"):
            continue
        changed += 1
        if apply:
            service.repository.save_report(
                _report_payload(editor, workflow_steps_from_approval_path(editor["approval_path"])),
                actor,
                report_id=report["id"],
            )
    return {"scanned": scanned, "changed": changed}


def backfill_submission_runtime(service, actor, *, apply: bool) -> dict[str, int]:
    changed = 0
    scanned = 0
    default_policy = None
    for submission in service.repository.list_submissions(user_token=actor.user_token):
        scanned += 1
        if service.repository.list_submission_approval_groups(submission["id"], user_token=actor.user_token):
            continue
        legacy_approvals = service.repository.list_submission_approvals(
            submission["id"],
            user_token=actor.user_token,
        )
        if not legacy_approvals:
            continue
        editor = service.repository.get_report_editor(submission["report_id"], user_token=actor.user_token)
        if not editor:
            continue
        workflow_steps = editor.get("workflow_steps") or workflow_steps_from_approval_path(
            editor.get("approval_path") or [],
        )
        approval_steps = [
            step
            for step in workflow_steps
            if str(step.get("step_type") or "").upper() == "APPROVAL"
        ]
        if not approval_steps:
            continue
        changed += 1
        if not apply:
            continue
        if default_policy is None:
            default_policy = service.approval_runtime.ensure_default_policy(actor)
        _apply_submission_runtime_backfill(
            service,
            actor,
            submission,
            approval_steps,
            legacy_approvals,
            default_policy,
        )
    return {"scanned": scanned, "changed": changed}


def _apply_submission_runtime_backfill(
    service,
    actor,
    submission: dict[str, Any],
    approval_steps: list[dict[str, Any]],
    legacy_approvals: list[dict[str, Any]],
    default_policy: dict[str, Any],
) -> None:
    current_pending_order = next(
        (
            int(approval.get("step_order") or 0)
            for approval in legacy_approvals
            if str(approval.get("status") or "").strip().upper() == "PENDING"
        ),
        None,
    )
    for step in approval_steps:
        legacy_approval = matching_legacy_approval(
            legacy_approvals,
            step_order=int(step.get("step_order") or 0),
            step_name=str(step.get("step_name") or ""),
        )
        if not legacy_approval:
            continue
        policy = (
            service.repository.get_approval_policy(
                step.get("approval_policy_id"),
                user_token=actor.user_token,
            )
            if step.get("approval_policy_id")
            else default_policy
        )
        effective_policy = build_effective_policy(step, policy or default_policy)
        state = native_state_from_legacy_approval(
            legacy_approval,
            current_pending_step_order=current_pending_order,
        )
        group_record = build_group_record(
            submission=submission,
            step=step,
            effective_policy=effective_policy,
            actor_name=actor.actor_name,
        )
        group_record["status"] = state["group_status"]
        group_record["activated_at"] = (
            submission.get("created_at") or utc_now_iso()
            if state["group_status"] != "PENDING"
            else None
        )
        group_record["resolved_at"] = state["resolved_at"]
        group_record["resolved_action"] = state["resolved_action"]
        group = service.repository.save_approval_group(group_record, actor)
        assignments = build_assignment_records(
            group=group,
            submission=submission,
            step=step,
            effective_policy=effective_policy,
            actor_name=actor.actor_name,
        )
        for assignment in assignments:
            assignment["group_id"] = group["id"]
        primary_assignment = assignments[0]
        primary_assignment["status"] = state["assignment_status"]
        primary_assignment["activated_at"] = (
            submission.get("created_at") or utc_now_iso()
            if state["assignment_status"] != "PENDING"
            else None
        )
        primary_assignment["resolved_at"] = state["resolved_at"]
        primary_assignment["resolved_action"] = state["resolved_action"]
        primary_assignment["resolved_comments"] = state["resolved_comments"]
        for assignment in assignments:
            saved_assignment = service.repository.save_approval_assignment(assignment, actor)
            _record_assignment_backfill_actions(
                service,
                actor,
                submission_id=submission["id"],
                group_id=group["id"],
                assignment=saved_assignment,
                legacy_approval=legacy_approval if saved_assignment["id"] == primary_assignment["id"] else None,
            )


def _record_assignment_backfill_actions(
    service,
    actor,
    *,
    submission_id: str,
    group_id: str,
    assignment: dict[str, Any],
    legacy_approval: dict[str, Any] | None,
) -> None:
    created_at = legacy_approval.get("approved_at") if legacy_approval else assignment.get("created_at")
    service.repository.add_approval_action(
        {
            "submission_id": submission_id,
            "group_id": group_id,
            "assignment_id": assignment["id"],
            "action_type": "ASSIGNMENT_CREATED",
            "created_at": assignment.get("created_at"),
            "metadata_json": {"status": assignment["status"]},
        },
        actor,
    )
    if assignment["status"] in {"ACTIVE", "APPROVED", "DENIED"}:
        service.repository.add_approval_action(
            {
                "submission_id": submission_id,
                "group_id": group_id,
                "assignment_id": assignment["id"],
                "action_type": "ASSIGNMENT_ACTIVATED",
                "created_at": assignment.get("activated_at") or assignment.get("created_at"),
                "metadata_json": {},
            },
            actor,
        )
    if legacy_approval and assignment.get("resolved_action"):
        service.repository.add_approval_action(
            {
                "submission_id": submission_id,
                "group_id": group_id,
                "assignment_id": assignment["id"],
                "action_type": assignment["resolved_action"],
                "comments": legacy_approval.get("comments") or "",
                "created_at": created_at,
                "metadata_json": {},
            },
            actor,
        )


def _report_payload(editor: dict[str, Any], workflow_steps: list[dict[str, Any]]) -> dict[str, Any]:
    return {
        "report_name": editor["report_name"],
        "payor": editor["payor"],
        "state": editor["state"],
        "lob": editor["lob"],
        "regulatory_body": editor["regulatory_body"],
        "frequency": editor["frequency"],
        "due_day": editor.get("due_day"),
        "sla_profile_id": editor.get("sla_profile_id"),
        "description": editor.get("description") or "",
        "submission_channel": editor.get("submission_channel") or "MANUAL",
        "selected_layout_template_id": editor.get("selected_layout_template_id"),
        "report_formats": editor.get("report_formats") or [],
        "approval_path": [],
        "workflow_steps": workflow_steps,
        "workflow_timeline": editor.get("workflow_timeline") or {},
        "layout_templates": editor.get("layout_templates") or [],
        "sql_queries": editor.get("sql_queries") or [],
        "storage_links": editor.get("storage_links") or [],
        "notes": editor.get("notes") or [],
        "comments": editor.get("comments") or [],
        "email_template": editor.get("email_template"),
    }


__all__ = ["backfill_report_definitions", "backfill_submission_runtime"]
