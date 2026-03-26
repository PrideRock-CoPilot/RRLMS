# Breadcrumbs: backend > app > sql > query store
# Purpose: Implement the query store module for this repository area.
# Public contract: Exports the module surface used by adjacent features and callers.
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
    """Render a query template by substituting format placeholders.

    Only operates on files under the ``queries/`` folder (loaded by
    ``load_query``).  The *format_values* must be system-controlled
    identifiers (table names, column lists, placeholder strings) —
    never user-supplied input.  Runtime parameter binding uses ``?``
    markers handled by the database connector.
    """
    return load_query(query_name).format(**format_values)