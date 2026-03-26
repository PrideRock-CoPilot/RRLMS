"""
Breadcrumbs: scripts > seed access review demo
Purpose: Apply the explicit admin-review demo seed to an already-provisioned backend schema.
Public contract: Run `python scripts/seed_access_review_demo.py` after schema bootstrap when you want an enabled admin reviewer plus pending access requests without mixing seed behavior into app startup.
"""
from __future__ import annotations

import argparse
from pathlib import Path
import sys

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from backend.app.config import get_settings
from backend.app.ops.access_review_demo_seed import seed_access_review_demo
from backend.app.repositories.rrlms_repository import RrlmsRepository


def build_argument_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description=(
            "Enable a Databricks user for admin review testing and create "
            "demo pending access requests in the configured RRLMS schema."
        )
    )
    parser.add_argument(
        "--workspace-user-email",
        default="",
        help="Workspace email to enable as the admin reviewer.",
    )
    parser.add_argument(
        "--workspace-user-name",
        default="",
        help="Display name for the enabled workspace user.",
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

    workspace_user_email = (
        arguments.workspace_user_email.strip()
        or settings.local_dev_user_email.strip()
    )
    if not workspace_user_email:
        raise RuntimeError(
            "A workspace user email is required. Pass --workspace-user-email "
            "or set RRLMS_LOCAL_DEV_USER_EMAIL before running the seed."
        )

    workspace_user_name = (
        arguments.workspace_user_name.strip()
        or settings.local_dev_user_name.strip()
        or workspace_user_email
    )

    repository = RrlmsRepository(settings)
    try:
        summary = seed_access_review_demo(
            repository,
            workspace_user_email=workspace_user_email,
            workspace_user_name=workspace_user_name,
            accept_active_agreements=not arguments.skip_agreement_acceptance,
        )
        pending_requests = [
            row
            for row in repository.list_access_request_rows()
            if str(row.get("request_status") or "").upper() == "PENDING"
        ]
    finally:
        repository.close()

    print(
        "Access review demo seed completed for "
        f"{summary.admin_email} with role assignment {summary.admin_role_assignment_id}."
    )
    print(
        f"Pending access requests available for review: {len(pending_requests)} "
        f"(seeded demo requests: {len(summary.pending_request_ids)})."
    )
    if summary.accepted_agreement_ids:
        print(
            "Accepted active user agreements for reviewer: "
            + ", ".join(summary.accepted_agreement_ids)
        )
    else:
        print("No active user agreements were auto-accepted for the reviewer.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
