"""
Breadcrumbs: scripts > bootstrap runtime
Purpose: Run the explicit schema bootstrap and optional local seed flow before starting local or E2E environments.
Public contract: Run `python scripts/bootstrap_runtime.py` to prepare the configured backend schema and optional dev seed data.
"""
from __future__ import annotations

from pathlib import Path
import sys

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from backend.app.config import get_settings
from backend.app.ops.runtime_bootstrap import bootstrap_runtime
from backend.app.repositories.rrlms_repository import RrlmsRepository


# Section: script entrypoint

def main() -> int:
    settings = get_settings()
    repository = RrlmsRepository(settings)
    try:
        seeded = bootstrap_runtime(repository)
    finally:
        repository.close()
    print("Schema bootstrap completed.")
    if seeded:
        print("Development seed and approval runtime backfill completed.")
    else:
        print("Development seed skipped.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
