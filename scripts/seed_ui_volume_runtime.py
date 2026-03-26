"""
Breadcrumbs: scripts > seed ui volume runtime
Purpose: Apply the explicit high-volume seed to an already-provisioned backend schema so list-heavy pages can be reviewed at 100-row scale.
Public contract: Run `python scripts/seed_ui_volume_runtime.py` after schema bootstrap when you want UI-volume test data without mixing seed behavior into app startup.
"""
from __future__ import annotations

import argparse
from pathlib import Path
import sys

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from backend.app.config import get_settings
from backend.app.ops.runtime_ui_volume_seed import (
    UiVolumeSeedOptions,
    seed_ui_volume_runtime,
)
from backend.app.repositories.rrlms_repository import RrlmsRepository
from backend.app.sql import table_names as tables


def build_argument_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description=(
            "Seed the configured RRLMS schema with deterministic large-list data "
            "for UI rendering and scrolling verification."
        )
    )
    parser.add_argument(
        "--list-count",
        type=int,
        default=100,
        help="Minimum number of rows to seed for major list surfaces.",
    )
    parser.add_argument(
        "--detail-count",
        type=int,
        default=100,
        help="Number of rows to seed for the deep report, submission, and correspondence detail lists.",
    )
    return parser


def main() -> int:
    arguments = build_argument_parser().parse_args()
    settings = get_settings()
    repository = RrlmsRepository(settings)
    try:
        missing_tables = repository.list_missing_tables(tables.ALL_TABLES)
        if missing_tables:
            preview = ", ".join(missing_tables[:5])
            if len(missing_tables) > 5:
                preview = f"{preview}, ..."
            raise RuntimeError(
                "UI-volume seed requires an existing schema. "
                f"Missing tables: {preview}. Run schema bootstrap first."
            )

        summary = seed_ui_volume_runtime(
            repository,
            UiVolumeSeedOptions(
                list_count=arguments.list_count,
                detail_count=arguments.detail_count,
            ),
        )
    finally:
        repository.close()

    print("UI-volume seed completed.")
    for label, value in summary.counts.items():
        print(f"{label}: {value}")
    print(f"deep_report_id: {summary.deep_report_id}")
    print(f"deep_submission_id: {summary.deep_submission_id}")
    print(f"deep_adhoc_request_id: {summary.deep_adhoc_request_id}")
    print(f"deep_report_change_request_id: {summary.deep_report_change_request_id}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
