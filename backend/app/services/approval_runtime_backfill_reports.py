"""
Breadcrumbs: backend > app > services > approval runtime backfill reports
Purpose: Backfill legacy report approval-path definitions into native workflow-step report editors.
Public contract: Exports report-definition backfill helpers used by the approval runtime cutover tooling.
"""
from __future__ import annotations

from typing import Any

from .approval_runtime_backfill_helpers import workflow_steps_from_approval_path


# Section: report definition backfill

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


__all__ = ["backfill_report_definitions"]
