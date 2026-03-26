"""
Breadcrumbs: backend > app > services > submission enrichment
Purpose: Provide the stable public submission-enrichment surface while delegating focused responsibilities to helper modules.
Public contract: Re-exports submission enrichment constants and helpers used by package assembly, dashboard reads, SLA scans, and approval inbox views.
"""
from __future__ import annotations

from .submission_enrichment_alerts import (
    OVERDUE_NOTIFICATION_TRIGGERS,
    build_alert_counts_by_submission,
    build_pending_approval_items,
)
from .submission_enrichment_runtime import enrich_submission_parts
from .submission_enrichment_status import (
    FINALIZED_WORKFLOW_STATES,
    FLAGGED_LIFECYCLE_ACTIONS,
    TERMINAL_TASK_STATUSES,
    lifecycle_flag_reason,
    submission_status_label,
)


__all__ = [
    "FINALIZED_WORKFLOW_STATES",
    "FLAGGED_LIFECYCLE_ACTIONS",
    "OVERDUE_NOTIFICATION_TRIGGERS",
    "TERMINAL_TASK_STATUSES",
    "build_alert_counts_by_submission",
    "build_pending_approval_items",
    "enrich_submission_parts",
    "lifecycle_flag_reason",
    "submission_status_label",
]
