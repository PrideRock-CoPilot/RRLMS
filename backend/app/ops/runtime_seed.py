# Breadcrumbs: backend > app > ops > runtime seed
# Purpose: Own the explicit local bootstrap seed and backfill helpers that must never run implicitly in production startup.
# Public contract: Exports seed_local_runtime for explicit ops commands that prepare local dev or E2E data.
from __future__ import annotations

from ..lib.auth import ActorContext
from ..services.approval_runtime_backfill import (
    backfill_report_definitions,
    backfill_submission_runtime,
)
from ..services.approval_runtime_service import ApprovalRuntimeService
from ..services.dev_seed import build_seed_payload
from ..services.dev_seed_support import (
    build_local_dev_admin_role_assignment_record,
    build_local_dev_admin_user_record,
)
from ..sql import table_names as tables


SEED_TABLE_MAP = {
    "users": tables.USERS,
    "config_values": tables.CONFIG_VALUES,
    "sla_profiles": tables.SLA_PROFILES,
    "holidays": tables.HOLIDAYS,
    "role_scopes": tables.ROLE_SCOPES,
    "role_assignments": tables.ROLE_ASSIGNMENTS,
    "access_requests": tables.ACCESS_REQUESTS,
    "user_agreements": tables.USER_AGREEMENTS,
    "notification_rules": tables.NOTIFICATION_RULES,
    "email_templates": tables.EMAIL_TEMPLATES,
    "report_definitions": tables.REPORT_DEFINITIONS,
    "report_layout_templates": tables.REPORT_LAYOUT_TEMPLATES,
    "report_sql_queries": tables.REPORT_SQL_QUERIES,
    "report_storage_links": tables.REPORT_STORAGE_LINKS,
    "report_notes": tables.REPORT_NOTES,
    "report_comments": tables.REPORT_COMMENTS,
    "submission_instances": tables.SUBMISSION_INSTANCES,
    "submission_tasks": tables.SUBMISSION_TASKS,
    "submission_artifacts": tables.SUBMISSION_ARTIFACTS,
    "submission_approvals": tables.SUBMISSION_APPROVALS,
    "submission_comments": tables.SUBMISSION_COMMENTS,
    "submission_activity": tables.SUBMISSION_ACTIVITY,
    "export_jobs": tables.EXPORT_JOBS,
}


# Section: explicit seed orchestration

def seed_local_runtime(repository) -> bool:
    if not repository.settings.enable_dev_seed:
        return False
    if repository._table_empty(tables.USERS):
        apply_seed_payload(repository, build_seed_payload(repository.settings))
    ensure_local_dev_access_records(repository)
    backfill_native_runtime_for_dev_seed(repository)
    return True


def apply_seed_payload(repository, payload: dict[str, list[dict[str, object]]]) -> None:
    for payload_key, table_name in SEED_TABLE_MAP.items():
        for record in payload.get(payload_key, []):
            existing = repository._fetch_one_sql(
                "shared/select_existing_id.sql",
                [record["id"]],
                table=repository.qualify(table_name),
            )
            if not existing:
                repository._insert(table_name, record)


def ensure_local_dev_access_records(repository) -> None:
    repository._upsert(
        tables.USERS,
        build_local_dev_admin_user_record(repository.settings),
    )
    repository._upsert(
        tables.ROLE_ASSIGNMENTS,
        build_local_dev_admin_role_assignment_record(repository.settings),
    )


def backfill_native_runtime_for_dev_seed(repository) -> None:
    actor = build_local_dev_backfill_actor(repository)
    service = _DevSeedBackfillService(repository)
    backfill_report_definitions(service, actor, apply=True)
    backfill_submission_runtime(service, actor, apply=True)


def build_local_dev_backfill_actor(repository) -> ActorContext:
    admin_user = build_local_dev_admin_user_record(repository.settings)
    admin_email = str(admin_user["email"]).strip().lower()
    return ActorContext(
        actor_id=admin_email,
        actor_name=str(admin_user["name"]),
        actor_email=admin_email,
        actor_role="ADMIN",
        user_token=None,
        auth_mode="system",
        access_granted=True,
    )


class _DevSeedBackfillService:
    def __init__(self, repository) -> None:
        self.repository = repository
        self.approval_runtime = ApprovalRuntimeService(
            repository,
            None,
            None,
            None,
        )


__all__ = [
    "SEED_TABLE_MAP",
    "apply_seed_payload",
    "backfill_native_runtime_for_dev_seed",
    "build_local_dev_backfill_actor",
    "ensure_local_dev_access_records",
    "seed_local_runtime",
]
