"""
Breadcrumbs: scripts > backfill submission external events
Purpose: Backfill legacy submission lifecycle actions into typed submission external-event records.
Public contract: Run `python scripts/backfill_submission_external_events.py [--apply]` to preview or persist the external-event backfill.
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
from backend.app.services.rrlms_service import RrlmsService
from backend.app.services.submission_governance_backfill import (
    backfill_submission_external_events,
)
from backend.app.services.support import build_system_actor


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Backfill legacy submission lifecycle actions into typed external filing events.",
    )
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Persist backfilled external events. Without this flag, the command reports what would be created.",
    )
    args = parser.parse_args()

    settings = get_settings()
    repository = RrlmsRepository(settings)
    service: RrlmsService | None = None
    try:
        bootstrap_schema(repository)
        service = RrlmsService(repository, settings)
        actor = build_system_actor(settings)
        summary = backfill_submission_external_events(service, actor, apply=args.apply)
    finally:
        if service is not None:
            service.close()
        else:
            repository.close()

    mode = "APPLY" if args.apply else "DRY RUN"
    print(f"Submission external-event backfill mode: {mode}")
    print(f"Submissions scanned: {summary['scanned_submissions']}")
    print(f"External events to create: {summary['pending_events']}")
    print(f"External events created: {summary['created_events']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
