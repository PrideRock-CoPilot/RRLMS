"""
Breadcrumbs: scripts > run background automation
Purpose: Execute unattended SLA, approval reminder, and notification delivery work outside the interactive app request path.
Public contract: Run this script from a Databricks Job or local shell when RRLMS background automation must continue without an active UI session.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from backend.app.config import get_settings
from backend.app.repositories.rrlms_repository import RrlmsRepository
from backend.app.services.rrlms_service import RrlmsService


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Run unattended RRLMS SLA, approval, and notification automation.",
    )
    parser.add_argument(
        "--output",
        choices=("text", "json"),
        default="text",
        help="Output format for the automation summary.",
    )
    return parser


def main() -> int:
    args = build_parser().parse_args()
    settings = get_settings()
    repository = RrlmsRepository(settings)
    service = RrlmsService(repository, settings)

    try:
        readiness = service.refresh_runtime_readiness()
        if not readiness.ready:
            raise RuntimeError(readiness.message)

        result = service.run_background_automation()
        if args.output == "json":
            print(json.dumps(result, indent=2))
        else:
            print(result["message"])
            print(
                "SLA scan: "
                f"{result['sla_scan']['scanned_submissions']} scanned / "
                f"{result['sla_scan']['queued_events']} queued events"
            )
            print(
                "Request scan: "
                f"{result['request_scan']['scanned_requests']} scanned / "
                f"{result['request_scan']['due_soon_requests']} due soon / "
                f"{result['request_scan']['overdue_requests']} overdue"
            )
            print(
                "Governance scan: "
                f"{result['governance_scan']['scanned_attestations']} attestations / "
                f"{result['governance_scan']['bypassed_attestations']} bypassed / "
                f"{result['governance_scan']['scanned_corrective_actions']} corrective actions / "
                f"{result['governance_scan']['overdue_corrective_actions']} overdue"
            )
            print(
                "Approval automation: "
                f"{result['approval_automation']['scanned_assignments']} scanned / "
                f"{result['approval_automation']['reminded_assignments']} reminded / "
                f"{result['approval_automation']['escalated_assignments']} escalated"
            )
            print(f"Delivered events: {result['delivered_events']}")
        return 0
    finally:
        service.close()


if __name__ == "__main__":
    raise SystemExit(main())
