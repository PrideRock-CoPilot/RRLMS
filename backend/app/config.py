# Breadcrumbs: backend > app > config
# Purpose: Expose the stable backend settings entrypoint without keeping all resolution details in one file.
# Public contract: Exports Settings and get_settings for backend services, repositories, and tests.

from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from .config_models import Settings
from .config_runtime import build_settings


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    repo_root = Path(__file__).resolve().parents[2]
    return build_settings(repo_root)
