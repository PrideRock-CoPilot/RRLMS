# Breadcrumbs: backend > app > services > dev seed ui volume payloads
# Purpose: Build a deterministic high-volume payload for UI list and detail rendering verification.
# Public contract: Exports the UI-volume payload builder used by explicit ops commands; it must never run implicitly at app startup.
from __future__ import annotations

from copy import deepcopy
from dataclasses import dataclass
from datetime import date, timedelta
from calendar import monthrange

from ..config import Settings
from ..domain.constants import (
    ADHOC_REQUEST_STATUSES,
    ADHOC_REQUEST_TYPES,
    EXPORT_STATUSES,
    NOTIFICATION_CHANNELS,
    NOTIFICATION_STATUSES,
    NOTIFICATION_TRIGGERS,
    REPORT_CHANGE_KINDS,
    REPORT_CHANGE_STATUSES,
    REQUEST_PARENT_TYPE_ADHOC,
    REQUEST_PARENT_TYPE_REPORT_CHANGE,
    ROLE_NAMES,
    SUBMISSION_ACTIONS,
    SUBMISSION_EXTERNAL_EVENT_STAGES,
    TIMING_UNIT_BUSINESS_DAYS,
    TIMING_UNIT_BUSINESS_HOURS,
    TIMING_UNIT_CALENDAR_DAYS,
    WORKFLOW_ANALYST_PRODUCTION,
    WORKFLOW_BUSINESS_OWNER_REVIEW,
    WORKFLOW_READY_TO_SUBMIT,
    WORKFLOW_REGULATORY_REVIEW,
    WORKFLOW_SUBMITTED_TO_STATE,
)
from .dev_seed_support import (
    build_default_email_blocks,
    build_local_dev_admin_user_record,
    load_report_query,
)


UI_VOLUME_DEEP_REPORT_ID = "RPT-VOL-001"
UI_VOLUME_DEEP_SUBMISSION_ID = "SUB-VOL-001"
UI_VOLUME_DEEP_ADHOC_REQUEST_ID = "adhoc-vol-001"
UI_VOLUME_DEEP_REPORT_CHANGE_REQUEST_ID = "rcr-vol-001"

_REFERENCE_TODAY = date(2026, 3, 23)
_OWNER_POOL: tuple[dict[str, str], ...] = (
    {"id": "manager-1", "name": "Sarah Johnson", "email": "sarah.johnson@rrlms.local", "role": "MANAGER"},
    {"id": "analyst-1", "name": "Mike Chen", "email": "mike.chen@rrlms.local", "role": "ANALYST"},
    {"id": "analyst-2", "name": "Emily Davis", "email": "emily.davis@rrlms.local", "role": "ANALYST"},
    {"id": "reviewer-1", "name": "John Smith", "email": "john.smith@rrlms.local", "role": "ANALYST"},
    {"id": "owner-1", "name": "Business Owner", "email": "owner-1@rrlms.local", "role": "BUSINESS_OWNER"},
    {"id": "compliance-1", "name": "Compliance User", "email": "compliance-1@rrlms.local", "role": "COMPLIANCE"},
)
_DROPDOWN_TYPES: tuple[str, ...] = (
    "payor",
    "state",
    "lob",
    "frequency",
    "filingBasis",
    "submissionChannel",
    "regulatoryBody",
    "requestSource",
    "requestOriginChannel",
    "attestationType",
    "evidenceType",
    "evidenceStorageProvider",
    "approvalOverrideRole",
)
_REPORT_QUERY_FILES: tuple[str, ...] = (
    "monthly_enrollment_report_v2.sql",
    "quarterly_financial_summary_v1.sql",
    "annual_compliance_review_v1.sql",
    "claims_analysis_report_v1.sql",
    "provider_network_update_v1.sql",
)
_REPORT_FORMATS: tuple[tuple[str, ...], ...] = (
    ("Excel", "CSV"),
    ("CSV", "PDF"),
    ("Excel", "PDF"),
    ("PDF",),
)
_SUBMISSION_CHANNELS: tuple[str, ...] = ("MANUAL", "API", "EMAIL")
_FREQUENCIES: tuple[str, ...] = ("Monthly", "Quarterly", "Annually", "Ad-Hoc")
_PAYORS: tuple[str, ...] = ("Medicaid", "Medicare", "Exchange", "Commercial")
_MARKET_STATES: tuple[str, ...] = ("MN", "TX", "CA", "NY", "FL", "AZ", "IL", "PA", "OH", "WA")
_LOBS: tuple[str, ...] = ("Individual", "Group", "Large Group", "Medicare Advantage")
_REGULATORS: tuple[str, ...] = ("SEC", "FINRA", "CFTC", "OCC", "FDIC", "CMS")
_WORKFLOW_STATE_SEQUENCE: tuple[str, ...] = (
    WORKFLOW_ANALYST_PRODUCTION,
    WORKFLOW_REGULATORY_REVIEW,
    WORKFLOW_BUSINESS_OWNER_REVIEW,
    WORKFLOW_READY_TO_SUBMIT,
    WORKFLOW_SUBMITTED_TO_STATE,
)


@dataclass(frozen=True)
class UiVolumeSeedOptions:
    list_count: int = 100
    detail_count: int = 100


def build_ui_volume_seed_payload(
    settings: Settings | None = None,
    options: UiVolumeSeedOptions | None = None,
) -> dict[str, list[dict[str, object]]]:
    resolved = options or UiVolumeSeedOptions()
    _validate_seed_options(resolved)
    return _merge_payload_sections(
        _build_user_payload(resolved),
        _build_dropdown_payload(resolved),
        _build_admin_payload(settings, resolved),
        _build_request_payload(resolved),
        _build_reporting_payload(resolved),
        _build_submission_payload(resolved),
    )


def _merge_payload_sections(
    *payloads: dict[str, list[dict[str, object]]],
) -> dict[str, list[dict[str, object]]]:
    merged: dict[str, list[dict[str, object]]] = {}
    for payload in payloads:
        for payload_key, records in payload.items():
            merged.setdefault(payload_key, []).extend(records)
    return merged


def _validate_seed_options(options: UiVolumeSeedOptions) -> None:
    if options.list_count < 1:
        raise ValueError("list_count must be at least 1 for UI-volume seeding.")
    if options.detail_count < 1:
        raise ValueError("detail_count must be at least 1 for UI-volume seeding.")


def _build_user_payload(options: UiVolumeSeedOptions) -> dict[str, list[dict[str, object]]]:
    records: list[dict[str, object]] = []
    for index in range(1, options.list_count + 1):
        owner = _owner(index)
        records.append(
            {
                "id": f"user-vol-{index:03d}",
                "name": f"Volume User {index:03d}",
                "email": f"volume.user.{index:03d}@rrlms.local",
                "role": owner["role"],
                "is_active": 1,
                "created_at": _iso_datetime(index, 8),
                "updated_at": _iso_datetime(index, 8),
            }
        )
    return {"users": records}


def _build_dropdown_payload(options: UiVolumeSeedOptions) -> dict[str, list[dict[str, object]]]:
    records: list[dict[str, object]] = []
    for config_type in _DROPDOWN_TYPES:
        for index in range(1, options.list_count + 1):
            records.append(
                {
                    "id": f"cfg-{config_type.lower()}-vol-{index:03d}",
                    "config_type": config_type,
                    "value_key": f"{config_type.upper()}_{index:03d}",
                    "display_value": _dropdown_display_value(config_type, index),
                    "start_date": "2026-01-01",
                    "end_date": None,
                    "created_by": "admin-1",
                    "created_at": _iso_datetime(index, 9),
                    "is_active": 1,
                }
            )
    return {"config_values": records}


def _build_admin_payload(
    settings: Settings | None,
    options: UiVolumeSeedOptions,
) -> dict[str, list[dict[str, object]]]:
    local_admin = build_local_dev_admin_user_record(settings)
    local_admin_email = str(local_admin["email"]).strip().lower()
    return {
        "sla_profiles": _build_sla_profiles(options.list_count),
        "holidays": _build_holidays(options.list_count),
        "role_scopes": _build_role_scopes(options.list_count),
        "role_assignments": _build_role_assignments(options.list_count),
        "access_requests": _build_access_requests(options.list_count),
        "user_agreements": _build_user_agreements(options.list_count),
        "user_agreement_acceptance": _build_user_agreement_acceptance(
            local_admin_email,
            options.list_count,
        ),
        "notification_rules": _build_notification_rules(options.list_count),
        "notification_events": _build_notification_events(options.list_count),
        "email_templates": _build_email_templates(options.list_count),
        "approval_policy_definitions": _build_approval_policies(options.list_count),
        "export_jobs": _build_export_jobs(options.list_count),
        "audit_log": _build_audit_log(options.list_count),
    }


def _build_request_payload(options: UiVolumeSeedOptions) -> dict[str, list[dict[str, object]]]:
    return {
        "adhoc_requests": _build_adhoc_requests(options.list_count),
        "report_change_requests": _build_report_change_requests(options.list_count),
        "correspondence": _build_request_correspondence(options.detail_count),
    }


def _build_reporting_payload(options: UiVolumeSeedOptions) -> dict[str, list[dict[str, object]]]:
    definitions: list[dict[str, object]] = []
    layouts: list[dict[str, object]] = []
    queries: list[dict[str, object]] = []
    links: list[dict[str, object]] = []
    notes: list[dict[str, object]] = []
    comments: list[dict[str, object]] = []

    for report_index in range(1, options.list_count + 1):
        report_id = _report_id(report_index)
        active_layout_id = _layout_id(
            report_index,
            options.detail_count if report_index == 1 else 1,
        )
        owner = _owner(report_index)
        definitions.append(
            {
                "id": report_id,
                "report_name": _report_name(report_index),
                "payor": _PAYORS[(report_index - 1) % len(_PAYORS)],
                "state": _MARKET_STATES[(report_index - 1) % len(_MARKET_STATES)],
                "lob": _LOBS[(report_index - 1) % len(_LOBS)],
                "regulatory_body": _REGULATORS[(report_index - 1) % len(_REGULATORS)],
                "frequency": _FREQUENCIES[(report_index - 1) % len(_FREQUENCIES)],
                "due_day": ((report_index - 1) % 27) + 1,
                "sla_profile_id": _sla_id(report_index),
                "description": f"Volume test report {report_index:03d} for large-list rendering verification.",
                "submission_channel": _SUBMISSION_CHANNELS[(report_index - 1) % len(_SUBMISSION_CHANNELS)],
                "selected_layout_template_id": active_layout_id,
                "report_formats_json": list(
                    _REPORT_FORMATS[(report_index - 1) % len(_REPORT_FORMATS)]
                ),
                "approval_path_json": _approval_path(owner),
                "workflow_steps_json": [],
                "workflow_timeline_json": {
                    "analyst_start_days": 5,
                    "manager_review_days": 3,
                    "compliance_review_days": 2,
                    "final_approval_days": 2,
                    "buffer_days": 1,
                },
                "email_template_id": "TMPL-DEFAULT",
                "is_active": 1,
                "created_at": _iso_datetime(report_index, 8),
                "created_by": owner["name"],
                "updated_at": _iso_datetime(report_index, 9),
                "updated_by": owner["name"],
                "deactivated_at": None,
                "deactivated_by": None,
            }
        )

        layout_total = options.detail_count if report_index == 1 else 1
        for version_index in range(1, layout_total + 1):
            layouts.append(
                {
                    "id": _layout_id(report_index, version_index),
                    "report_id": report_id,
                    "template_name": f"{_report_name(report_index)} Layout",
                    "version": f"v{version_index}.0",
                    "delimiter": ",",
                    "include_headers": 1,
                    "custom_header_row": "Column A,Column B,Column C",
                    "include_footers": 1 if version_index == layout_total else 0,
                    "footer_content": "Volume verification footer",
                    "filename_pattern": f"{_report_slug(report_index)}_{{{{YYYY}}}}_{{{{MM}}}}.csv",
                    "sections_json": [
                        {
                            "id": f"SEC-VOL-{report_index:03d}-{version_index:03d}",
                            "section_type": "TABLE",
                            "section_name": f"Primary Section {version_index:03d}",
                            "columns": [
                                {
                                    "id": f"COL-VOL-{report_index:03d}-{version_index:03d}-001",
                                    "column_name": "record_id",
                                    "custom_header": "Record ID",
                                    "data_type": "TEXT",
                                    "is_required": True,
                                    "max_length": "40",
                                    "description": "Synthetic identifier used for UI-volume testing.",
                                    "validation_rules": "ALPHANUMERIC",
                                }
                            ],
                        }
                    ],
                    "effective_date": (date(2025, 1, 1) + timedelta(days=version_index)).isoformat(),
                    "expiration_date": None if version_index == layout_total else (date(2025, 1, 1) + timedelta(days=version_index + 30)).isoformat(),
                    "created_at": _iso_datetime(version_index, 10),
                    "created_by": owner["name"],
                    "is_active": 1 if version_index == layout_total else 0,
                }
            )

        query_total = options.detail_count if report_index == 1 else 1
        for version_index in range(1, query_total + 1):
            query_text = load_report_query(
                _REPORT_QUERY_FILES[(version_index - 1) % len(_REPORT_QUERY_FILES)]
            )
            queries.append(
                {
                    "id": _sql_id(report_index, version_index),
                    "report_id": report_id,
                    "query_text": f"{query_text}\n-- UI volume query version {version_index:03d}",
                    "version": f"v{version_index}.0",
                    "change_description": f"Volume seed SQL revision {version_index:03d}",
                    "created_at": _iso_datetime(version_index, 11),
                    "created_by": owner["name"],
                    "is_active": 1 if version_index == query_total else 0,
                }
            )

        link_total = options.detail_count if report_index == 1 else 1
        for link_index in range(1, link_total + 1):
            links.append(
                {
                    "id": _link_id(report_index, link_index),
                    "report_id": report_id,
                    "link_type": "SHAREPOINT",
                    "link_url": f"https://sharepoint.example.invalid/reports/{report_id.lower()}/link-{link_index:03d}",
                    "link_name": f"Linked Evidence {link_index:03d}",
                    "description": f"Volume storage link {link_index:03d} for {_report_name(report_index)}.",
                    "created_at": _iso_datetime(link_index, 12),
                    "is_active": 1,
                }
            )

        note_total = options.detail_count if report_index == 1 else 1
        for note_index in range(1, note_total + 1):
            notes.append(
                {
                    "id": _note_id(report_index, note_index),
                    "report_id": report_id,
                    "content": f"Volume note {note_index:03d} for {_report_name(report_index)}.",
                    "author": owner["name"],
                    "created_at": _iso_datetime(note_index, 13),
                    "is_pinned": 1 if note_index == 1 else 0,
                    "is_active": 1,
                }
            )

        comment_total = options.detail_count if report_index == 1 else 1
        for comment_index in range(1, comment_total + 1):
            comments.append(
                {
                    "id": _report_comment_id(report_index, comment_index),
                    "report_id": report_id,
                    "tab_context": ("layout", "sql", "notes")[comment_index % 3],
                    "content": f"Volume report comment {comment_index:03d} for {_report_name(report_index)}.",
                    "author": owner["name"],
                    "author_role": owner["role"],
                    "created_at": _iso_datetime(comment_index, 14),
                    "is_active": 1,
                }
            )

    return {
        "report_definitions": definitions,
        "report_layout_templates": layouts,
        "report_sql_queries": queries,
        "report_storage_links": links,
        "report_notes": notes,
        "report_comments": comments,
    }


def _build_submission_payload(options: UiVolumeSeedOptions) -> dict[str, list[dict[str, object]]]:
    submissions: list[dict[str, object]] = []
    tasks: list[dict[str, object]] = []
    artifacts: list[dict[str, object]] = []
    comments: list[dict[str, object]] = []
    activity: list[dict[str, object]] = []
    actions: list[dict[str, object]] = []
    attestations: list[dict[str, object]] = []
    external_events: list[dict[str, object]] = []
    evidence: list[dict[str, object]] = []
    corrective_actions: list[dict[str, object]] = []

    for submission_index in range(1, options.list_count + 1):
        report_index = ((submission_index - 1) % options.list_count) + 1
        submission_id = _submission_id(submission_index)
        owner = _owner(submission_index)
        due_to_state = _reference_due_date(submission_index)
        workflow_state = _WORKFLOW_STATE_SEQUENCE[(submission_index - 1) % len(_WORKFLOW_STATE_SEQUENCE)]
        submitted_date = None
        status = "Open"
        if workflow_state == WORKFLOW_SUBMITTED_TO_STATE:
            submitted_date = min(due_to_state, _REFERENCE_TODAY).isoformat()
            status = "Completed"
        risk_level = "OVERDUE" if due_to_state < _REFERENCE_TODAY and submitted_date is None else "NORMAL"
        submissions.append(
            {
                "id": submission_id,
                "submission_id": submission_id,
                "report_id": _report_id(report_index),
                "report_name": _report_name(report_index),
                "payor": _PAYORS[(report_index - 1) % len(_PAYORS)],
                "state": _MARKET_STATES[(report_index - 1) % len(_MARKET_STATES)],
                "lob": _LOBS[(report_index - 1) % len(_LOBS)],
                "regulatory_body": _REGULATORS[(report_index - 1) % len(_REGULATORS)],
                "frequency": _FREQUENCIES[(report_index - 1) % len(_FREQUENCIES)],
                "period_start": _period_start(submission_index).isoformat(),
                "period_end": _period_end(submission_index).isoformat(),
                "workflow_state": workflow_state,
                "internal_data_ready": (_period_end(submission_index) + timedelta(days=5)).isoformat(),
                "idd": (_period_end(submission_index) + timedelta(days=8)).isoformat(),
                "due_to_plan": (due_to_state - timedelta(days=2)).isoformat(),
                "due_to_state": due_to_state.isoformat(),
                "submitted_date": submitted_date,
                "assigned_analyst": owner["name"],
                "risk_level": risk_level,
                "days_until_due": (due_to_state - _REFERENCE_TODAY).days,
                "report_format": _REPORT_FORMATS[(submission_index - 1) % len(_REPORT_FORMATS)][0],
                "layout_version": "v100.0" if submission_index == 1 else "v1.0",
                "status": status,
                "created_at": _iso_datetime(submission_index, 8),
                "created_by": owner["name"],
                "updated_at": _iso_datetime(submission_index, 9),
                "is_active": 1,
            }
        )

        task_total = options.detail_count if submission_index == 1 else 2
        for task_index in range(1, task_total + 1):
            tasks.append(
                {
                    "id": f"TASK-VOL-{submission_index:03d}-{task_index:03d}",
                    "submission_id": submission_id,
                    "task_name": f"Volume Task {task_index:03d}",
                    "status": ("TODO", "IN_PROGRESS", "COMPLETED", "CANCELLED")[task_index % 4],
                    "assignee": owner["name"],
                    "due_date": (due_to_state - timedelta(days=(task_index % 10) + 1)).isoformat(),
                    "created_at": _iso_datetime(task_index, 10),
                    "completed_at": _iso_datetime(task_index, 11) if task_index % 4 == 2 else None,
                    "description": f"Submission volume task {task_index:03d} for {submission_id}.",
                    "is_active": 1,
                }
            )

        record_total = options.detail_count if submission_index == 1 else 1
        for item_index in range(1, record_total + 1):
            artifacts.append(
                {
                    "id": f"ART-VOL-{submission_index:03d}-{item_index:03d}",
                    "submission_id": submission_id,
                    "artifact_name": f"{submission_id}-artifact-{item_index:03d}.pdf",
                    "artifact_url": f"https://storage.example.invalid/submissions/{submission_id.lower()}/artifact-{item_index:03d}.pdf",
                    "artifact_type": ("REPORT_PACKAGE", "SUPPORTING_DOC", "ACKNOWLEDGMENT")[item_index % 3],
                    "version": f"v{item_index}.0",
                    "uploaded_by": owner["name"],
                    "uploaded_at": _iso_datetime(item_index, 12),
                    "file_size": f"{(item_index % 9) + 1}.2 MB",
                    "status": "Active",
                    "is_active": 1,
                }
            )
            comments.append(
                {
                    "id": f"SCMT-VOL-{submission_index:03d}-{item_index:03d}",
                    "submission_id": submission_id,
                    "author": owner["name"],
                    "author_role": owner["role"],
                    "content": f"Submission volume comment {item_index:03d} for {submission_id}.",
                    "created_at": _iso_datetime(item_index, 13),
                    "is_active": 1,
                }
            )
            activity.append(
                {
                    "id": f"ACT-VOL-{submission_index:03d}-{item_index:03d}",
                    "submission_id": submission_id,
                    "action": ("Submission Created", "Task Updated", "Evidence Linked", "Status Updated")[item_index % 4],
                    "actor": owner["name"],
                    "timestamp": _iso_datetime(item_index, 14),
                    "details": f"Submission activity {item_index:03d} for {submission_id}.",
                    "is_active": 1,
                }
            )
            actions.append(
                {
                    "id": f"SACT-VOL-{submission_index:03d}-{item_index:03d}",
                    "submission_id": submission_id,
                    "action_type": SUBMISSION_ACTIONS[(item_index - 1) % len(SUBMISSION_ACTIONS)],
                    "reason": f"Volume submission action {item_index:03d}",
                    "effective_date": (_REFERENCE_TODAY - timedelta(days=item_index % 30)).isoformat(),
                    "comments": f"Submission action detail {item_index:03d} for {submission_id}.",
                    "metadata_json": {"source": "ui-volume", "sequence": item_index},
                    "created_at": _iso_datetime(item_index, 15),
                    "created_by": owner["name"],
                    "is_active": 1,
                }
            )

        if submission_index == 1:
            for item_index in range(1, options.detail_count + 1):
                event_id = f"EVT-VOL-{item_index:03d}"
                external_events.append(
                    {
                        "id": event_id,
                        "submission_id": submission_id,
                        "stage": SUBMISSION_EXTERNAL_EVENT_STAGES[(item_index - 1) % len(SUBMISSION_EXTERNAL_EVENT_STAGES)],
                        "event_date": (_REFERENCE_TODAY - timedelta(days=item_index % 45)).isoformat(),
                        "summary": f"Submission external event {item_index:03d} for {submission_id}.",
                        "metadata_json": {"sequence": item_index, "source": "ui-volume", "status": "captured"},
                        "created_at": _iso_datetime(item_index, 16),
                        "created_by": owner["name"],
                        "is_active": 1,
                    }
                )
                attestations.append(
                    {
                        "id": f"ATT-VOL-{item_index:03d}",
                        "submission_id": submission_id,
                        "attestation_type": f"Attestation Type {item_index:03d}",
                        "requested_role": _OWNER_POOL[(item_index - 1) % len(_OWNER_POOL)]["role"],
                        "requested_from": _OWNER_POOL[(item_index - 1) % len(_OWNER_POOL)]["name"],
                        "due_at": (_REFERENCE_TODAY + timedelta(days=(item_index % 21) - 10)).isoformat(),
                        "status": ("PENDING", "ATTESTED", "REJECTED", "BYPASSED_DUE_TO_DEADLINE")[item_index % 4],
                        "comments": f"Attestation detail {item_index:03d}.",
                        "responded_at": _iso_datetime(item_index, 17) if item_index % 4 else None,
                        "bypass_reason": "Missed attestation window." if item_index % 4 == 0 else "",
                        "created_at": _iso_datetime(item_index, 17),
                        "created_by": owner["name"],
                        "updated_at": _iso_datetime(item_index, 17),
                        "updated_by": owner["name"],
                        "is_active": 1,
                    }
                )
                evidence.append(
                    {
                        "id": f"EVD-VOL-{item_index:03d}",
                        "submission_id": submission_id,
                        "external_event_id": event_id,
                        "evidence_type": f"Evidence Type {item_index:03d}",
                        "storage_provider": f"Storage Provider {((item_index - 1) % 10) + 1:03d}",
                        "reference_url": f"https://evidence.example.invalid/submissions/{submission_id.lower()}/evidence-{item_index:03d}",
                        "checksum_hash": f"sha256-{item_index:064d}"[-64:],
                        "captured_at": _iso_datetime(item_index, 18),
                        "captured_by": owner["name"],
                        "retention_until": (date(2036, 1, 1) + timedelta(days=item_index)).isoformat(),
                        "description": f"Submission evidence {item_index:03d}.",
                        "created_at": _iso_datetime(item_index, 18),
                        "created_by": owner["name"],
                        "updated_at": _iso_datetime(item_index, 18),
                        "updated_by": owner["name"],
                        "is_active": 1,
                    }
                )
                corrective_actions.append(
                    {
                        "id": f"CORRACT-VOL-{item_index:03d}",
                        "submission_id": submission_id,
                        "external_event_id": event_id,
                        "issue_source": ("Technical Reject", "Business Return", "Penalty Notice")[item_index % 3],
                        "issue_identified_at": (_REFERENCE_TODAY - timedelta(days=item_index % 60)).isoformat(),
                        "resubmission_reason": f"Corrective reason {item_index:03d}.",
                        "resubmission_due_date": (_REFERENCE_TODAY + timedelta(days=item_index % 45)).isoformat(),
                        "corrective_action_summary": f"Corrective action summary {item_index:03d}.",
                        "resolution_summary": "" if item_index % 2 else f"Resolved corrective action {item_index:03d}.",
                        "closed_at": _iso_datetime(item_index, 19) if item_index % 2 == 0 else None,
                        "created_at": _iso_datetime(item_index, 19),
                        "created_by": owner["name"],
                        "updated_at": _iso_datetime(item_index, 19),
                        "updated_by": owner["name"],
                        "is_active": 1,
                    }
                )

    return {
        "submission_instances": submissions,
        "submission_tasks": tasks,
        "submission_artifacts": artifacts,
        "submission_comments": comments,
        "submission_activity": activity,
        "submission_actions": actions,
        "submission_attestations": attestations,
        "submission_external_events": external_events,
        "submission_evidence": evidence,
        "submission_corrective_actions": corrective_actions,
    }


def _build_sla_profiles(count: int) -> list[dict[str, object]]:
    return [
        {
            "id": _sla_id(index),
            "code": f"VOL_SLA_{index:03d}",
            "name": f"Volume SLA {index:03d}",
            "description": f"High-volume SLA profile {index:03d}.",
            "review_days": (index % 10) + 1,
            "submission_days": (index % 15) + 5,
            "active": 1,
            "created_at": _iso_datetime(index, 8),
            "updated_at": _iso_datetime(index, 8),
        }
        for index in range(1, count + 1)
    ]


def _build_holidays(count: int) -> list[dict[str, object]]:
    return [
        {
            "id": f"holiday-vol-{index:03d}",
            "calendar_code": f"VOL_{_MARKET_STATES[(index - 1) % len(_MARKET_STATES)]}",
            "market_state": _MARKET_STATES[(index - 1) % len(_MARKET_STATES)],
            "name": f"Volume Holiday {index:03d}",
            "holiday_date": (date(2026, 1, 1) + timedelta(days=index)).isoformat(),
            "is_recurring": 0 if index % 2 else 1,
            "is_active": 1,
            "created_at": _iso_datetime(index, 9),
            "updated_at": _iso_datetime(index, 9),
        }
        for index in range(1, count + 1)
    ]


def _build_role_scopes(count: int) -> list[dict[str, object]]:
    return [
        {
            "id": f"role-scope-vol-{index:03d}",
            "principal": f"volume.user.{index:03d}@rrlms.local",
            "role": ROLE_NAMES[index % len(ROLE_NAMES)],
            "lob": _LOBS[(index - 1) % len(_LOBS)],
            "state": _MARKET_STATES[(index - 1) % len(_MARKET_STATES)],
            "submission_state": _WORKFLOW_STATE_SEQUENCE[(index - 1) % len(_WORKFLOW_STATE_SEQUENCE)],
            "is_active": 1,
            "created_at": _iso_datetime(index, 10),
            "updated_at": _iso_datetime(index, 10),
        }
        for index in range(1, count + 1)
    ]


def _build_role_assignments(count: int) -> list[dict[str, object]]:
    return [
        {
            "id": f"assignment-vol-{index:03d}",
            "assignment_type": "USER",
            "principal_identifier": f"volume.user.{index:03d}@rrlms.local",
            "role_name": ROLE_NAMES[index % len(ROLE_NAMES)],
            "effective_from": _iso_datetime(index, 8),
            "effective_until": None,
            "reason": f"UI volume role assignment {index:03d}.",
            "is_active": 1,
            "created_at": _iso_datetime(index, 8),
            "updated_at": _iso_datetime(index, 8),
            "created_by": "admin-1",
            "updated_by": "admin-1",
        }
        for index in range(1, count + 1)
    ]


def _build_access_requests(count: int) -> list[dict[str, object]]:
    records: list[dict[str, object]] = []
    for index in range(1, count + 1):
        records.append(
            {
                "id": f"access-vol-pending-{index:03d}",
                "requester_email": f"pending.requester.{index:03d}@rrlms.local",
                "requester_name": f"Pending Requester {index:03d}",
                "requested_role": ROLE_NAMES[(index + 1) % len(ROLE_NAMES)],
                "business_justification": f"Pending access request {index:03d} for UI-volume validation.",
                "manager_email": _owner(index)["email"],
                "request_status": "PENDING",
                "submitted_at": _iso_datetime(index, 11),
                "reviewed_at": None,
                "reviewed_by": None,
                "reviewer_comments": None,
                "approved_role": None,
                "is_active": 1,
                "created_at": _iso_datetime(index, 11),
                "updated_at": _iso_datetime(index, 11),
            }
        )
    for index in range(1, count + 1):
        approved = index % 2 == 0
        records.append(
            {
                "id": f"access-vol-reviewed-{index:03d}",
                "requester_email": f"reviewed.requester.{index:03d}@rrlms.local",
                "requester_name": f"Reviewed Requester {index:03d}",
                "requested_role": ROLE_NAMES[(index + 2) % len(ROLE_NAMES)],
                "business_justification": f"Reviewed access request {index:03d} for UI-volume validation.",
                "manager_email": _owner(index + 5)["email"],
                "request_status": "APPROVED" if approved else "DENIED",
                "submitted_at": _iso_datetime(index, 12),
                "reviewed_at": _iso_datetime(index, 13),
                "reviewed_by": "sarah.johnson@rrlms.local",
                "reviewer_comments": "Approved for testing." if approved else "Denied pending scope alignment.",
                "approved_role": ROLE_NAMES[(index + 2) % len(ROLE_NAMES)] if approved else None,
                "is_active": 1,
                "created_at": _iso_datetime(index, 12),
                "updated_at": _iso_datetime(index, 13),
            }
        )
    return records


def _build_user_agreements(count: int) -> list[dict[str, object]]:
    return [
        {
            "id": f"agreement-vol-{index:03d}",
            "agreement_type": "CUSTOM" if index % 2 else "TERMS_OF_SERVICE",
            "title": f"Volume User Agreement {index:03d}",
            "content": f"Agreement content {index:03d} used for large-list UI verification.",
            "version": f"{(index % 5) + 1}.0",
            "effective_from": _iso_datetime(index, 8),
            "effective_until": None,
            "requires_acceptance": 1 if index % 3 else 0,
            "is_active": 1,
            "created_at": _iso_datetime(index, 8),
            "updated_at": _iso_datetime(index, 8),
            "created_by": "admin-1",
            "updated_by": "admin-1",
        }
        for index in range(1, count + 1)
    ]


def _build_user_agreement_acceptance(
    user_email: str,
    count: int,
) -> list[dict[str, object]]:
    return [
        {
            "id": f"accept-vol-{index:03d}",
            "user_email": user_email,
            "agreement_id": f"agreement-vol-{index:03d}",
            "agreement_version": f"{(index % 5) + 1}.0",
            "accepted_at": _iso_datetime(index, 9),
            "ip_address": None,
            "user_agent": "ui-volume-seed",
            "is_active": 1,
            "created_at": _iso_datetime(index, 9),
        }
        for index in range(1, count + 1)
    ]


def _build_notification_rules(count: int) -> list[dict[str, object]]:
    return [
        {
            "id": f"rule-vol-{index:03d}",
            "code": f"VOL_RULE_{index:03d}",
            "name": f"Volume Notification Rule {index:03d}",
            "trigger_event": NOTIFICATION_TRIGGERS[(index - 1) % len(NOTIFICATION_TRIGGERS)],
            "channel": NOTIFICATION_CHANNELS[(index - 1) % len(NOTIFICATION_CHANNELS)],
            "recipients": f"notifications-{index:03d}@rrlms.local",
            "enabled": 1,
            "is_active": 1,
            "created_at": _iso_datetime(index, 10),
            "updated_at": _iso_datetime(index, 10),
        }
        for index in range(1, count + 1)
    ]


def _build_notification_events(count: int) -> list[dict[str, object]]:
    return [
        {
            "id": f"notif-vol-{index:03d}",
            "trigger_event": NOTIFICATION_TRIGGERS[(index - 1) % len(NOTIFICATION_TRIGGERS)],
            "channel": NOTIFICATION_CHANNELS[(index - 1) % len(NOTIFICATION_CHANNELS)],
            "recipients": f"recipient-{index:03d}@rrlms.local",
            "subject": f"Volume notification {index:03d}",
            "body": f"Notification body {index:03d} for large-list verification.",
            "status": NOTIFICATION_STATUSES[(index - 1) % len(NOTIFICATION_STATUSES)],
            "attempts": index % 4,
            "related_entity_type": ("submission_instance", "adhoc_request", "report_change_request")[index % 3],
            "related_entity_id": _related_entity_id(index, count),
            "error_message": "" if index % 3 else "Synthetic delivery failure for UI-volume testing.",
            "created_at": _iso_datetime(index, 11),
            "updated_at": _iso_datetime(index, 11),
            "sent_at": _iso_datetime(index, 12) if index % 3 else None,
            "created_by": _owner(index)["name"],
            "is_active": 1,
        }
        for index in range(1, count + 1)
    ]


def _build_email_templates(count: int) -> list[dict[str, object]]:
    records: list[dict[str, object]] = []
    for index in range(1, count + 1):
        blocks = deepcopy(build_default_email_blocks())
        for block in blocks:
            styles = block.get("styles") or {}
            if isinstance(styles, dict) and "buttonColor" in styles:
                styles["buttonColor"] = "#003DA5"
        records.append(
            {
                "id": f"TMPL-VOL-{index:03d}",
                "name": f"Volume Template {index:03d}",
                "subject": f"Volume Approval Template {index:03d}",
                "logo_url": "",
                "brand_color": "#003DA5",
                "blocks_json": blocks,
                "is_default": 0,
                "created_by": _owner(index)["name"],
                "created_at": _iso_datetime(index, 12),
                "updated_at": _iso_datetime(index, 12),
                "is_active": 1,
            }
        )
    return records


def _build_approval_policies(count: int) -> list[dict[str, object]]:
    records: list[dict[str, object]] = [
        {
            "id": "POLICY-DEFAULT",
            "code": "POLICY_DEFAULT",
            "name": "Default Sequential Approval",
            "description": "Seeded default approval policy for UI-volume testing.",
            "approval_mode": "SEQUENTIAL",
            "any_activation_strategy": "ALL_AT_ONCE",
            "minimum_approvals": 1,
            "reminder_delay_days": 2,
            "reminder_interval_days": 2,
            "escalation_delay_days": 5,
            "reminder_delay_unit": TIMING_UNIT_BUSINESS_DAYS,
            "reminder_interval_unit": TIMING_UNIT_BUSINESS_DAYS,
            "escalation_delay_unit": TIMING_UNIT_BUSINESS_DAYS,
            "escalation_targets_json": [],
            "default_delegate_targets_json": [],
            "is_active": 1,
            "created_at": _iso_datetime(1, 8),
            "created_by": "Admin User",
            "updated_at": _iso_datetime(1, 8),
            "updated_by": "Admin User",
        }
    ]
    timing_units = (
        TIMING_UNIT_BUSINESS_DAYS,
        TIMING_UNIT_BUSINESS_HOURS,
        TIMING_UNIT_CALENDAR_DAYS,
    )
    for index in range(2, count + 1):
        records.append(
            {
                "id": f"policy-vol-{index:03d}",
                "code": f"VOL_POLICY_{index:03d}",
                "name": f"Volume Approval Policy {index:03d}",
                "description": f"Approval policy {index:03d} for list-volume verification.",
                "approval_mode": ("SEQUENTIAL", "ALL", "ANY")[index % 3],
                "any_activation_strategy": ("ALL_AT_ONCE", "PRIMARY_SUBSET_FIRST")[index % 2],
                "minimum_approvals": 1 if index % 3 else 2,
                "reminder_delay_days": (index % 5) + 1,
                "reminder_interval_days": (index % 4) + 1,
                "escalation_delay_days": (index % 6) + 2,
                "reminder_delay_unit": timing_units[(index - 1) % len(timing_units)],
                "reminder_interval_unit": timing_units[index % len(timing_units)],
                "escalation_delay_unit": timing_units[(index + 1) % len(timing_units)],
                "escalation_targets_json": [{"type": "USER", "value": _owner(index)["email"]}],
                "default_delegate_targets_json": [{"type": "USER", "value": _owner(index + 1)["email"]}],
                "is_active": 1,
                "created_at": _iso_datetime(index, 8),
                "created_by": _owner(index)["name"],
                "updated_at": _iso_datetime(index, 8),
                "updated_by": _owner(index)["name"],
            }
        )
    return records


def _build_export_jobs(count: int) -> list[dict[str, object]]:
    return [
        {
            "id": f"JOB-VOL-{index:03d}",
            "requested_at": _iso_datetime(index, 14),
            "job_type": ("operational", "compliance", "risk", "audit")[index % 4],
            "format": ("CSV", "XLSX", "PDF")[index % 3],
            "status": EXPORT_STATUSES[(index - 1) % len(EXPORT_STATUSES)],
            "runs": (index % 7) + 1,
            "requested_by": _owner(index)["name"],
            "download_url": f"https://downloads.example.invalid/ui-volume/job-{index:03d}",
            "is_active": 1,
        }
        for index in range(1, count + 1)
    ]


def _build_audit_log(count: int) -> list[dict[str, object]]:
    return [
        {
            "id": f"audit-vol-{index:03d}",
            "entity_type": "submission_instance",
            "entity_id": _submission_id(((index - 1) % count) + 1),
            "action": ("CREATE", "UPDATE", "STATUS_CHANGE", "ASSIGN")[index % 4],
            "actor_id": "manager-1",
            "actor_name": "Sarah Johnson",
            "actor_role": "MANAGER",
            "reason": f"Volume audit reason {index:03d}",
            "comments": f"Volume audit comment {index:03d}",
            "changes_json": {
                "source": "ui-volume",
                "sequence": index,
                "workflow_state": _WORKFLOW_STATE_SEQUENCE[(index - 1) % len(_WORKFLOW_STATE_SEQUENCE)],
            },
            "created_at": _iso_datetime(index, 15),
        }
        for index in range(1, count + 1)
    ]


def _build_adhoc_requests(count: int) -> list[dict[str, object]]:
    records: list[dict[str, object]] = []
    for index in range(1, count + 1):
        owner = _owner(index)
        status = ADHOC_REQUEST_STATUSES[(index - 1) % len(ADHOC_REQUEST_STATUSES)]
        records.append(
            {
                "id": f"adhoc-vol-{index:03d}",
                "business_id": f"ADHOC-2026-{index:03d}",
                "request_type": ADHOC_REQUEST_TYPES[(index - 1) % len(ADHOC_REQUEST_TYPES)],
                "source": _dropdown_display_value("requestSource", index),
                "origin_channel": _dropdown_display_value("requestOriginChannel", index),
                "requester_name": f"Ad Hoc Requester {index:03d}",
                "requester_email": f"adhoc.requester.{index:03d}@rrlms.local",
                "state_contact_name": f"State Contact {index:03d}",
                "state_contact_email": f"state.contact.{index:03d}@regulator.example.invalid",
                "related_report_id": _report_id(((index - 1) % count) + 1),
                "related_report_name": _report_name(((index - 1) % count) + 1),
                "impacted_staff_json": [owner["name"], _owner(index + 1)["name"]],
                "due_date": (_REFERENCE_TODAY + timedelta(days=index - (count // 2))).isoformat(),
                "request_detail": f"Ad hoc request detail {index:03d} for UI-volume testing.",
                "status": status,
                "resolution_summary": "" if index <= 2 else f"Resolution summary {index:03d}.",
                "submit_elsewhere": 1 if index % 5 == 0 else 0,
                "owner_name": owner["name"],
                "created_at": _iso_datetime(index, 9),
                "created_by": owner["name"],
                "updated_at": _iso_datetime(index, 10),
                "updated_by": owner["name"],
                "closed_at": _iso_datetime(index, 11) if status in {"CLOSED", "FULFILLED", "ROUTED_ELSEWHERE"} else None,
                "is_active": 1,
            }
        )
    return records


def _build_report_change_requests(count: int) -> list[dict[str, object]]:
    records: list[dict[str, object]] = []
    for index in range(1, count + 1):
        owner = _owner(index + 3)
        target_report_index = ((index - 1) % count) + 1
        status = REPORT_CHANGE_STATUSES[(index - 1) % len(REPORT_CHANGE_STATUSES)]
        records.append(
            {
                "id": f"rcr-vol-{index:03d}",
                "business_id": f"RCR-2026-{index:03d}",
                "request_kind": REPORT_CHANGE_KINDS[(index - 1) % len(REPORT_CHANGE_KINDS)],
                "source": _dropdown_display_value("requestSource", index + 5),
                "origin_channel": _dropdown_display_value("requestOriginChannel", index + 5),
                "requester_name": f"Report Change Requester {index:03d}",
                "requester_email": f"report.change.requester.{index:03d}@rrlms.local",
                "state_contact_name": f"Regulator Contact {index:03d}",
                "state_contact_email": f"regulator.contact.{index:03d}@example.invalid",
                "target_report_id": _report_id(target_report_index),
                "target_report_name": _report_name(target_report_index),
                "due_date": (_REFERENCE_TODAY + timedelta(days=index - (count // 3))).isoformat(),
                "requested_changes_summary": f"Requested change summary {index:03d} for UI-volume testing.",
                "status": status,
                "implementation_outcome": "" if status not in {"IMPLEMENTED", "CLOSED"} else f"Implemented change {index:03d}.",
                "implemented_report_id": _report_id(target_report_index) if status in {"IMPLEMENTED", "CLOSED"} else None,
                "owner_name": owner["name"],
                "created_at": _iso_datetime(index, 10),
                "created_by": owner["name"],
                "updated_at": _iso_datetime(index, 11),
                "updated_by": owner["name"],
                "closed_at": _iso_datetime(index, 12) if status in {"IMPLEMENTED", "CLOSED", "DENIED"} else None,
                "is_active": 1,
            }
        )
    return records


def _build_request_correspondence(detail_count: int) -> list[dict[str, object]]:
    records: list[dict[str, object]] = []
    for index in range(1, detail_count + 1):
        owner = _owner(index)
        for parent_type, parent_id, prefix in (
            (REQUEST_PARENT_TYPE_ADHOC, UI_VOLUME_DEEP_ADHOC_REQUEST_ID, "adhoc"),
            (REQUEST_PARENT_TYPE_REPORT_CHANGE, UI_VOLUME_DEEP_REPORT_CHANGE_REQUEST_ID, "rcr"),
        ):
            records.append(
                {
                    "id": f"corr-{prefix}-vol-{index:03d}",
                    "parent_entity_type": parent_type,
                    "parent_entity_id": parent_id,
                    "direction": ("OUTBOUND", "INBOUND")[index % 2],
                    "channel": ("EMAIL", "TEAMS", "PHONE")[index % 3],
                    "occurred_at": _iso_datetime(index, 13),
                    "participants_json": [owner["email"], f"state.contact.{index:03d}@example.invalid"],
                    "subject": f"{prefix.upper()} correspondence {index:03d}",
                    "summary": f"Structured {prefix} correspondence record {index:03d}.",
                    "external_message_id": f"{prefix}-message-{index:03d}",
                    "external_thread_id": f"{prefix}-thread-{((index - 1) // 5) + 1:03d}",
                    "evidence_url": f"https://evidence.example.invalid/requests/{prefix}/{index:03d}",
                    "created_at": _iso_datetime(index, 13),
                    "created_by": owner["name"],
                    "updated_at": _iso_datetime(index, 13),
                    "updated_by": owner["name"],
                    "is_active": 1,
                }
            )
    return records


def _dropdown_display_value(config_type: str, index: int) -> str:
    prefixes = {
        "payor": "Payor",
        "state": "State",
        "lob": "LOB",
        "frequency": "Frequency",
        "filingBasis": "Filing Basis",
        "submissionChannel": "Submission Channel",
        "regulatoryBody": "Regulatory Body",
        "requestSource": "Request Source",
        "requestOriginChannel": "Origin Channel",
        "attestationType": "Attestation Type",
        "evidenceType": "Evidence Type",
        "evidenceStorageProvider": "Storage Provider",
        "approvalOverrideRole": "Override Role",
    }
    if config_type == "approvalOverrideRole" and index <= len(ROLE_NAMES):
        return ROLE_NAMES[index - 1]
    if config_type == "state" and index <= len(_MARKET_STATES):
        return _MARKET_STATES[index - 1]
    if config_type == "payor" and index <= len(_PAYORS):
        return _PAYORS[index - 1]
    if config_type == "lob" and index <= len(_LOBS):
        return _LOBS[index - 1]
    if config_type == "regulatoryBody" and index <= len(_REGULATORS):
        return _REGULATORS[index - 1]
    if config_type == "frequency" and index <= len(_FREQUENCIES):
        return _FREQUENCIES[index - 1]
    if config_type == "submissionChannel" and index <= len(_SUBMISSION_CHANNELS):
        return _SUBMISSION_CHANNELS[index - 1]
    return f"{prefixes.get(config_type, config_type.title())} {index:03d}"


def _approval_path(owner: dict[str, str]) -> list[dict[str, object]]:
    return [
        {
            "step_order": 1,
            "step_name": "Analyst Review",
            "approver_role": "Analyst",
            "approver_name": _OWNER_POOL[1]["name"],
            "approver_email": _OWNER_POOL[1]["email"],
            "is_required": True,
            "send_email": False,
            "email_template_id": "TMPL-DEFAULT",
            "email_sent_at": None,
            "approval_link": None,
        },
        {
            "step_order": 2,
            "step_name": "Manager Review",
            "approver_role": "Manager",
            "approver_name": _OWNER_POOL[0]["name"],
            "approver_email": _OWNER_POOL[0]["email"],
            "is_required": True,
            "send_email": False,
            "email_template_id": "TMPL-DEFAULT",
            "email_sent_at": None,
            "approval_link": None,
        },
        {
            "step_order": 3,
            "step_name": "Compliance Review",
            "approver_role": "Compliance",
            "approver_name": _OWNER_POOL[5]["name"],
            "approver_email": _OWNER_POOL[5]["email"],
            "is_required": True,
            "send_email": False,
            "email_template_id": "TMPL-DEFAULT",
            "email_sent_at": None,
            "approval_link": None,
        },
    ]


def _owner(index: int) -> dict[str, str]:
    return _OWNER_POOL[(index - 1) % len(_OWNER_POOL)]


def _period_start(index: int) -> date:
    month_number = ((index - 1) % 12) + 1
    year = 2025 + ((index - 1) // 12)
    return date(year, month_number, 1)


def _period_end(index: int) -> date:
    start = _period_start(index)
    return date(start.year, start.month, monthrange(start.year, start.month)[1])


def _reference_due_date(index: int) -> date:
    if index == 1:
        return _REFERENCE_TODAY - timedelta(days=30)
    return _REFERENCE_TODAY + timedelta(days=index - 50)


def _report_id(index: int) -> str:
    return f"RPT-VOL-{index:03d}"


def _report_name(index: int) -> str:
    if index == 1:
        return "001 Volume Report Editor Stress Test"
    return f"Volume Test Report {index:03d}"


def _report_slug(index: int) -> str:
    return _report_name(index).lower().replace(" ", "_").replace("-", "_")


def _layout_id(report_index: int, version_index: int) -> str:
    return f"TMPL-VOL-{report_index:03d}-{version_index:03d}"


def _sql_id(report_index: int, version_index: int) -> str:
    return f"SQL-VOL-{report_index:03d}-{version_index:03d}"


def _link_id(report_index: int, link_index: int) -> str:
    return f"LINK-VOL-{report_index:03d}-{link_index:03d}"


def _note_id(report_index: int, note_index: int) -> str:
    return f"NOTE-VOL-{report_index:03d}-{note_index:03d}"


def _report_comment_id(report_index: int, comment_index: int) -> str:
    return f"RCMT-VOL-{report_index:03d}-{comment_index:03d}"


def _submission_id(index: int) -> str:
    return f"SUB-VOL-{index:03d}"


def _sla_id(index: int) -> str:
    return f"sla-vol-{index:03d}"


def _related_entity_id(index: int, count: int) -> str:
    entity_type = ("submission_instance", "adhoc_request", "report_change_request")[index % 3]
    if entity_type == "submission_instance":
        return _submission_id(index)
    if entity_type == "adhoc_request":
        return f"adhoc-vol-{((index - 1) % count) + 1:03d}"
    return f"rcr-vol-{((index - 1) % count) + 1:03d}"


def _iso_datetime(index: int, hour: int) -> str:
    month_number = ((index - 1) % 12) + 1
    year = 2025 + ((index - 1) // 365)
    day = ((index - 1) % 28) + 1
    return f"{year:04d}-{month_number:02d}-{day:02d}T{hour:02d}:00:00Z"


__all__ = [
    "UI_VOLUME_DEEP_ADHOC_REQUEST_ID",
    "UI_VOLUME_DEEP_REPORT_CHANGE_REQUEST_ID",
    "UI_VOLUME_DEEP_REPORT_ID",
    "UI_VOLUME_DEEP_SUBMISSION_ID",
    "UiVolumeSeedOptions",
    "build_ui_volume_seed_payload",
]
