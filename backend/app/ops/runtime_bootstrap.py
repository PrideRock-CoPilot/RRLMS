# Breadcrumbs: backend > app > ops > runtime bootstrap
# Purpose: Keep schema bootstrap and local seed orchestration in explicit ops modules rather than implicit app startup hooks.
# Public contract: Exports bootstrap_schema and bootstrap_runtime for scripts that prepare local or migration environments.
from __future__ import annotations

from .runtime_seed import seed_local_runtime


# Section: explicit bootstrap entrypoints

def bootstrap_schema(repository) -> None:
    repository.bootstrap()


def bootstrap_runtime(repository) -> bool:
    bootstrap_schema(repository)
    return seed_local_runtime(repository)


__all__ = ["bootstrap_runtime", "bootstrap_schema"]
