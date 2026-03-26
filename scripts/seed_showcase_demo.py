"""
Breadcrumbs: scripts > seed showcase demo
Purpose: Apply the deterministic Help Center showcase dataset to an already-provisioned backend schema.
Public contract: Run `python scripts/seed_showcase_demo.py` after schema bootstrap when you want the standard dummy dataset, showcase requests, access-review records, and stable help-walkthrough anchors without mixing any seed behavior into app startup.
"""
from __future__ import annotations

import argparse
from pathlib import Path
import sys

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from backend.app.config import get_settings
from backend.app.ops.showcase_demo_seed import seed_showcase_demo
from backend.app.repositories.rrlms_repository import RrlmsRepository


def build_argument_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description=(
            "Prepare the Help Center showcase dataset, including stable walkthrough "
            "records, request intake examples, and managed access review demo data."
        )
    )
    parser.add_argument(
        "--workspace-user-email",
        default="",
        help="Workspace email to enable for the access-review portion of the showcase.",
    )
    parser.add_argument(
        "--workspace-user-name",
        default="",
        help="Display name for the enabled workspace user.",
    )
    parser.add_argument(
        "--skip-base-seed",
        action="store_true",
        help="Do not reapply the standard dummy-data dataset before the showcase overlay.",
    )
    parser.add_argument(
        "--skip-access-review",
        action="store_true",
        help="Do not apply the managed-access demo overlay.",
    )
    parser.add_argument(
        "--skip-agreement-acceptance",
        action="store_true",
        help="Do not pre-accept active user agreements for the enabled reviewer.",
    )
    return parser


def main() -> int:
    arguments = build_argument_parser().parse_args()
    settings = get_settings()
    repository = RrlmsRepository(settings)
    try:
        summary = seed_showcase_demo(
            repository,
            workspace_user_email=arguments.workspace_user_email.strip(),
            workspace_user_name=arguments.workspace_user_name.strip(),
            include_base_seed=not arguments.skip_base_seed,
            include_access_review=not arguments.skip_access_review,
            accept_active_agreements=not arguments.skip_agreement_acceptance,
        )
    finally:
        repository.close()

    print("Showcase demo seed completed.")
    print(
        "Stable walkthrough anchors: "
        f"report={summary.report_id}, submission={summary.submission_id}, "
        f"adhoc_request={summary.adhoc_request_id}, "
        f"report_change_request={summary.report_change_request_id}"
    )
    print(
        "Overlay counts: "
        + ", ".join(
            f"{key}={value}"
            for key, value in sorted(summary.overlay_counts.items())
        )
    )
    if summary.pending_access_request_ids:
        print(
            "Managed access requests available for review: "
            + ", ".join(summary.pending_access_request_ids)
        )
    else:
        print("Managed access overlay skipped.")
    if summary.accepted_agreement_ids:
        print(
            "Accepted active user agreements for reviewer: "
            + ", ".join(summary.accepted_agreement_ids)
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
