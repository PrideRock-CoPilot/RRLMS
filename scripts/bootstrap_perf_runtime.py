"""
Breadcrumbs: scripts > bootstrap perf runtime
Purpose: Seed a Databricks-backed performance environment with realistic RRLMS scale for API-first capacity tests.
Public contract: Run `python scripts/bootstrap_perf_runtime.py` to prepare the dedicated perf dataset; never use it for local SQLite smoke data.
"""
from __future__ import annotations

import argparse
from pathlib import Path
import sys

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from backend.app.config import get_settings
from backend.app.ops.runtime_perf_seed import PerfSeedOptions, bootstrap_perf_runtime
from backend.app.repositories.rrlms_repository import RrlmsRepository


# Section: script entrypoint

def main() -> int:
    parser = argparse.ArgumentParser(description="Bootstrap the Databricks-backed RRLMS performance dataset.")
    parser.add_argument("--submission-count", type=int, default=100_000)
    parser.add_argument("--tasks-per-submission", type=int, default=3)
    parser.add_argument("--comments-per-submission", type=int, default=1)
    parser.add_argument("--activity-events-per-submission", type=int, default=2)
    parser.add_argument("--artifact-every", type=int, default=3)
    parser.add_argument("--action-every", type=int, default=4)
    args = parser.parse_args()

    settings = get_settings()
    repository = RrlmsRepository(settings)
    try:
        summary = bootstrap_perf_runtime(
            repository,
            PerfSeedOptions(
                submission_count=args.submission_count,
                tasks_per_submission=args.tasks_per_submission,
                comments_per_submission=args.comments_per_submission,
                activity_events_per_submission=args.activity_events_per_submission,
                artifact_every=args.artifact_every,
                action_every=args.action_every,
            ),
        )
    finally:
        repository.close()

    print("Performance bootstrap completed.")
    for key, value in summary.items():
        print(f"{key}: {value}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
