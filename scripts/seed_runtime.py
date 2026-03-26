"""
Breadcrumbs: scripts > seed runtime
Purpose: Apply only the explicit dummy-data seed to an already-provisioned backend schema.
Public contract: Run `python scripts/seed_runtime.py` after schema bootstrap when you want the standard test dataset without mixing in table creation.
"""
from __future__ import annotations

from pathlib import Path
import sys

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from backend.app.config import get_settings
from backend.app.ops.runtime_seed import seed_local_runtime
from backend.app.repositories.rrlms_repository import RrlmsRepository
from backend.app.sql import table_names as tables


def main() -> int:
    settings = get_settings()
    repository = RrlmsRepository(settings)
    try:
        missing_tables = repository.list_missing_tables(tables.ALL_TABLES)
        if missing_tables:
            preview = ", ".join(missing_tables[:5])
            if len(missing_tables) > 5:
                preview = f"{preview}, ..."
            raise RuntimeError(
                "Dummy-data seed requires an existing schema. "
                f"Missing tables: {preview}. Run schema bootstrap first."
            )

        seeded = seed_local_runtime(repository)
    finally:
        repository.close()

    if seeded:
        print("Dummy-data seed and approval runtime backfill completed.")
    else:
        print("Dummy-data seed skipped.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
