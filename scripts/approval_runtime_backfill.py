"""
Breadcrumbs: scripts > approval runtime backfill
Purpose: Provide the explicit one-time command that backfills legacy approval definitions and submission approvals into the native runtime.
Public contract: Run `python scripts/approval_runtime_backfill.py [--apply]` to scan or apply the approval runtime cutover backfill.
"""
from __future__ import annotations

import argparse
from pathlib import Path
import sys

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from backend.app.config import get_settings
from backend.app.ops.runtime_bootstrap import bootstrap_schema
from backend.app.repositories.rrlms_repository import RrlmsRepository
from backend.app.services.approval_runtime_backfill import (
    backfill_report_definitions,
    backfill_submission_runtime,
)
from backend.app.services.rrlms_service import RrlmsService
from backend.app.services.support import build_system_actor


# Section: approval runtime cutover script

def main() -> int:
    parser = argparse.ArgumentParser(
        description="Backfill legacy report approvals into the native approval runtime.",
    )
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Persist the detected backfill changes. Without this flag the command only reports counts.",
    )
    args = parser.parse_args()

    settings = get_settings()
    repository = RrlmsRepository(settings)
    service: RrlmsService | None = None
    try:
        bootstrap_schema(repository)
        service = RrlmsService(repository, settings)
        actor = build_system_actor(settings)
        report_summary = backfill_report_definitions(service, actor, apply=args.apply)
        submission_summary = backfill_submission_runtime(service, actor, apply=args.apply)
    finally:
        if service is not None:
            service.close()
        else:
            repository.close()

    mode = "APPLY" if args.apply else "DRY RUN"
    print(f"Approval runtime backfill mode: {mode}")
    print(
        "Reports scanned: {scanned}, reports to backfill: {changed}".format(
            **report_summary,
        ),
    )
    print(
        "Submissions scanned: {scanned}, submissions to backfill: {changed}".format(
            **submission_summary,
        ),
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
