"""
Breadcrumbs: backend > app > ops > showcase demo seed
Purpose: Apply a deterministic showcase overlay on top of the standard dummy dataset so help walkthroughs and department demos use stable records.
Public contract: Exports seed_showcase_demo for explicit operator-run commands that prepare the Help Center live walkthrough and narrated demo dataset without mixing seed behavior into app startup.
"""
from __future__ import annotations

from dataclasses import dataclass

from ..domain.request_constants import (
    ADHOC_REQUEST_STATUS_IN_REVIEW,
    ADHOC_REQUEST_TYPE_REPORT,
    CORRESPONDENCE_DIRECTION_INBOUND,
    CORRESPONDENCE_DIRECTION_OUTBOUND,
    REPORT_CHANGE_KIND_TEMPLATE_UPDATE,
    REPORT_CHANGE_STATUS_IMPLEMENTING,
    REQUEST_PARENT_TYPE_ADHOC,
    REQUEST_PARENT_TYPE_REPORT_CHANGE,
)
from ..ops.access_review_demo_seed import (
    AccessReviewDemoSeedSummary,
    seed_access_review_demo,
)
from ..services.dev_seed import build_seed_payload
from ..sql import table_names as tables
from .runtime_seed import (
    apply_seed_payload,
    backfill_native_runtime_for_dev_seed,
    ensure_local_dev_access_records,
)


SHOWCASE_REPORT_ID = "RPT-001"
SHOWCASE_SUBMISSION_ID = "SUB-2026-001"
SHOWCASE_ADHOC_REQUEST_ID = "adhoc-showcase-001"
SHOWCASE_REPORT_CHANGE_REQUEST_ID = "rcr-showcase-001"
SHOWCASE_ACCESS_REQUEST_ID = "access-demo-evelyn-rivera"

_SHOWCASE_BASE_TIMESTAMP = "2026-03-23T15:00:00Z"


@dataclass(frozen=True)
class ShowcaseDemoSeedSummary:
    report_id: str
    submission_id: str
    adhoc_request_id: str
    report_change_request_id: str
    pending_access_request_ids: tuple[str, ...]
    accepted_agreement_ids: tuple[str, ...]
    workspace_user_email: str | None
    base_seed_applied: bool
    overlay_counts: dict[str, int]


def seed_showcase_demo(
    repository,
    *,
    workspace_user_email: str = "",
    workspace_user_name: str = "",
    include_base_seed: bool = True,
    include_access_review: bool = True,
    accept_active_agreements: bool = True,
    apply_runtime_backfill: bool = True,
) -> ShowcaseDemoSeedSummary:
    missing_tables = repository.list_missing_tables(tables.ALL_TABLES)
    if missing_tables:
        preview = ", ".join(missing_tables[:5])
        if len(missing_tables) > 5:
            preview = f"{preview}, ..."
        raise RuntimeError(
            "Showcase demo seed requires an existing schema. "
            f"Missing tables: {preview}. Run schema bootstrap first."
        )

    if include_base_seed:
        apply_seed_payload(repository, build_seed_payload(repository.settings))
        ensure_local_dev_access_records(repository)

    apply_seed_payload(repository, build_showcase_seed_payload())

    if apply_runtime_backfill:
        backfill_native_runtime_for_dev_seed(repository)

    access_summary: AccessReviewDemoSeedSummary | None = None
    resolved_workspace_user_email: str | None = None
    if include_access_review:
        resolved_workspace_user_email = _resolve_workspace_user_email(
            repository,
            explicit_email=workspace_user_email,
        )
        access_summary = seed_access_review_demo(
            repository,
            workspace_user_email=resolved_workspace_user_email,
            workspace_user_name=_resolve_workspace_user_name(
                repository,
                explicit_name=workspace_user_name,
                fallback_email=resolved_workspace_user_email,
            ),
            accept_active_agreements=accept_active_agreements,
        )

    overlay_payload = build_showcase_seed_payload()
    return ShowcaseDemoSeedSummary(
        report_id=SHOWCASE_REPORT_ID,
        submission_id=SHOWCASE_SUBMISSION_ID,
        adhoc_request_id=SHOWCASE_ADHOC_REQUEST_ID,
        report_change_request_id=SHOWCASE_REPORT_CHANGE_REQUEST_ID,
        pending_access_request_ids=(
            access_summary.pending_request_ids
            if access_summary is not None
            else ()
        ),
        accepted_agreement_ids=(
            access_summary.accepted_agreement_ids
            if access_summary is not None
            else ()
        ),
        workspace_user_email=resolved_workspace_user_email,
        base_seed_applied=include_base_seed,
        overlay_counts={
            payload_key: len(records)
            for payload_key, records in overlay_payload.items()
        },
    )


def build_showcase_seed_payload() -> dict[str, list[dict[str, object]]]:
    return {
        "adhoc_requests": [build_showcase_adhoc_request_record()],
        "report_change_requests": [build_showcase_report_change_request_record()],
        "correspondence": list(build_showcase_correspondence_records()),
    }


def build_showcase_adhoc_request_record() -> dict[str, object]:
    return {
        "id": SHOWCASE_ADHOC_REQUEST_ID,
        "business_id": "ADHOC-2026-900",
        "request_type": ADHOC_REQUEST_TYPE_REPORT,
        "source": "State Regulator",
        "origin_channel": "Email",
        "requester_name": "Jordan Lee",
        "requester_email": "jordan.lee@rrlms.local",
        "state_contact_name": "Morgan Blake",
        "state_contact_email": "morgan.blake@regulator.example.invalid",
        "related_report_id": SHOWCASE_REPORT_ID,
        "related_report_name": "Monthly Enrollment Report",
        "impacted_staff_json": ["Mike Chen", "Sarah Johnson", "Compliance User"],
        "due_date": "2026-03-29",
        "request_detail": (
            "Regulator asked for a walkthrough of the updated monthly enrollment package "
            "and requested confirmation that the current template reflects the latest "
            "premium amount field."
        ),
        "status": ADHOC_REQUEST_STATUS_IN_REVIEW,
        "resolution_summary": "",
        "submit_elsewhere": 0,
        "owner_name": "Mike Chen",
        "created_at": _SHOWCASE_BASE_TIMESTAMP,
        "created_by": "Mike Chen",
        "updated_at": "2026-03-23T16:45:00Z",
        "updated_by": "Sarah Johnson",
        "closed_at": None,
        "is_active": 1,
    }


def build_showcase_report_change_request_record() -> dict[str, object]:
    return {
        "id": SHOWCASE_REPORT_CHANGE_REQUEST_ID,
        "business_id": "RCR-2026-900",
        "request_kind": REPORT_CHANGE_KIND_TEMPLATE_UPDATE,
        "source": "Operations Governance Council",
        "origin_channel": "Teams",
        "requester_name": "Priya Nair",
        "requester_email": "priya.nair@rrlms.local",
        "state_contact_name": "Morgan Blake",
        "state_contact_email": "morgan.blake@regulator.example.invalid",
        "target_report_id": SHOWCASE_REPORT_ID,
        "target_report_name": "Monthly Enrollment Report",
        "due_date": "2026-03-31",
        "requested_changes_summary": (
            "Update the approved layout and filing notes so the premium amount guidance, "
            "regulator commentary, and filing instructions align with the March 2026 review pack."
        ),
        "status": REPORT_CHANGE_STATUS_IMPLEMENTING,
        "implementation_outcome": "",
        "implemented_report_id": None,
        "owner_name": "Sarah Johnson",
        "created_at": "2026-03-23T15:20:00Z",
        "created_by": "Sarah Johnson",
        "updated_at": "2026-03-23T17:05:00Z",
        "updated_by": "Sarah Johnson",
        "closed_at": None,
        "is_active": 1,
    }


def build_showcase_correspondence_records() -> tuple[dict[str, object], ...]:
    return (
        {
            "id": "corr-showcase-adhoc-001",
            "parent_entity_type": REQUEST_PARENT_TYPE_ADHOC,
            "parent_entity_id": SHOWCASE_ADHOC_REQUEST_ID,
            "direction": CORRESPONDENCE_DIRECTION_INBOUND,
            "channel": "EMAIL",
            "occurred_at": "2026-03-23T15:10:00Z",
            "participants_json": [
                "morgan.blake@regulator.example.invalid",
                "mike.chen@rrlms.local",
            ],
            "subject": "Monthly enrollment package clarification",
            "summary": "Regulator requested a live explanation of the revised package before the next submission cycle begins.",
            "external_message_id": "showcase-adhoc-message-001",
            "external_thread_id": "showcase-adhoc-thread-001",
            "evidence_url": "https://evidence.example.invalid/requests/showcase/adhoc/001",
            "created_at": "2026-03-23T15:10:00Z",
            "created_by": "Morgan Blake",
            "updated_at": "2026-03-23T15:10:00Z",
            "updated_by": "Morgan Blake",
            "is_active": 1,
        },
        {
            "id": "corr-showcase-adhoc-002",
            "parent_entity_type": REQUEST_PARENT_TYPE_ADHOC,
            "parent_entity_id": SHOWCASE_ADHOC_REQUEST_ID,
            "direction": CORRESPONDENCE_DIRECTION_OUTBOUND,
            "channel": "TEAMS",
            "occurred_at": "2026-03-23T16:00:00Z",
            "participants_json": [
                "mike.chen@rrlms.local",
                "sarah.johnson@rrlms.local",
                "compliance-1@rrlms.local",
            ],
            "subject": "Internal prep for regulator walkthrough",
            "summary": "Analyst asked manager and compliance to align on the talk track, evidence, and expected filing questions.",
            "external_message_id": "showcase-adhoc-message-002",
            "external_thread_id": "showcase-adhoc-thread-002",
            "evidence_url": "https://evidence.example.invalid/requests/showcase/adhoc/002",
            "created_at": "2026-03-23T16:00:00Z",
            "created_by": "Mike Chen",
            "updated_at": "2026-03-23T16:00:00Z",
            "updated_by": "Mike Chen",
            "is_active": 1,
        },
        {
            "id": "corr-showcase-rcr-001",
            "parent_entity_type": REQUEST_PARENT_TYPE_REPORT_CHANGE,
            "parent_entity_id": SHOWCASE_REPORT_CHANGE_REQUEST_ID,
            "direction": CORRESPONDENCE_DIRECTION_INBOUND,
            "channel": "EMAIL",
            "occurred_at": "2026-03-23T15:25:00Z",
            "participants_json": [
                "priya.nair@rrlms.local",
                "sarah.johnson@rrlms.local",
            ],
            "subject": "Template update request approved for build",
            "summary": "Operations governance approved the template refresh and asked for the change to stay tied to the current showcase report.",
            "external_message_id": "showcase-rcr-message-001",
            "external_thread_id": "showcase-rcr-thread-001",
            "evidence_url": "https://evidence.example.invalid/requests/showcase/rcr/001",
            "created_at": "2026-03-23T15:25:00Z",
            "created_by": "Priya Nair",
            "updated_at": "2026-03-23T15:25:00Z",
            "updated_by": "Priya Nair",
            "is_active": 1,
        },
        {
            "id": "corr-showcase-rcr-002",
            "parent_entity_type": REQUEST_PARENT_TYPE_REPORT_CHANGE,
            "parent_entity_id": SHOWCASE_REPORT_CHANGE_REQUEST_ID,
            "direction": CORRESPONDENCE_DIRECTION_OUTBOUND,
            "channel": "EMAIL",
            "occurred_at": "2026-03-23T17:05:00Z",
            "participants_json": [
                "sarah.johnson@rrlms.local",
                "morgan.blake@regulator.example.invalid",
            ],
            "subject": "Planned template delivery timing",
            "summary": "Manager confirmed the revised template will remain attached to the March showcase story and be ready for review before filing.",
            "external_message_id": "showcase-rcr-message-002",
            "external_thread_id": "showcase-rcr-thread-001",
            "evidence_url": "https://evidence.example.invalid/requests/showcase/rcr/002",
            "created_at": "2026-03-23T17:05:00Z",
            "created_by": "Sarah Johnson",
            "updated_at": "2026-03-23T17:05:00Z",
            "updated_by": "Sarah Johnson",
            "is_active": 1,
        },
    )


def _resolve_workspace_user_email(repository, *, explicit_email: str) -> str:
    if explicit_email.strip():
        return explicit_email.strip().lower()
    settings = getattr(repository, "settings", None)
    fallback = str(getattr(settings, "local_dev_user_email", "") or "").strip().lower()
    if fallback:
        return fallback
    raise RuntimeError(
        "A workspace user email is required for showcase access-review seeding. "
        "Pass an explicit workspace email or configure RRLMS_LOCAL_DEV_USER_EMAIL."
    )


def _resolve_workspace_user_name(
    repository,
    *,
    explicit_name: str,
    fallback_email: str,
) -> str:
    if explicit_name.strip():
        return explicit_name.strip()
    settings = getattr(repository, "settings", None)
    fallback = str(getattr(settings, "local_dev_user_name", "") or "").strip()
    return fallback or fallback_email


__all__ = [
    "SHOWCASE_ACCESS_REQUEST_ID",
    "SHOWCASE_ADHOC_REQUEST_ID",
    "SHOWCASE_REPORT_CHANGE_REQUEST_ID",
    "SHOWCASE_REPORT_ID",
    "SHOWCASE_SUBMISSION_ID",
    "ShowcaseDemoSeedSummary",
    "build_showcase_adhoc_request_record",
    "build_showcase_correspondence_records",
    "build_showcase_report_change_request_record",
    "build_showcase_seed_payload",
    "seed_showcase_demo",
]
