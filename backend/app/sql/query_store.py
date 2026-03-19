from __future__ import annotations

from functools import lru_cache
from pathlib import Path


QUERY_ROOT = Path(__file__).with_name("queries")


@lru_cache(maxsize=None)
def load_query(query_name: str) -> str:
    query_path = QUERY_ROOT / query_name
    if not query_path.exists():
        raise FileNotFoundError(f"SQL query file not found: {query_name}")
    return query_path.read_text(encoding="utf-8").strip()


def render_query(query_name: str, **format_values: str) -> str:
    return load_query(query_name).format(**format_values)