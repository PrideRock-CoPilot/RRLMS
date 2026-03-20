# Breadcrumbs: scripts > generate schema sql
# Purpose: Implement the generate schema sql module for this repository area.
# Public contract: Exports the module surface used by adjacent features and callers.
from __future__ import annotations

import argparse
from pathlib import Path
import sys
from textwrap import dedent


REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from backend.app.sql.bootstrap import build_bootstrap_statements


DEFAULT_OUTPUT = REPO_ROOT / "backend" / "app" / "sql" / "ddl" / "create_all_tables.sql"


def render_schema_sql(catalog: str, schema: str) -> str:
    qualified_schema = f"{catalog}.{schema}"

    def qualify(table_name: str) -> str:
        return f"{qualified_schema}.{table_name}"

    statements = [
        dedent(statement).strip()
        for statement in build_bootstrap_statements(qualify)
    ]
    rendered_statements = "\n\n".join(f"{statement};" for statement in statements)

    return "\n".join(
        [
            "-- RRLMS full schema creation script",
            "-- Generated from backend/app/sql/bootstrap.py.",
            "-- Refresh with:",
            "--   python scripts/generate_schema_sql.py --catalog main --schema rrlms",
            f"-- Update the catalog/schema here if your deployment target differs from {qualified_schema}.",
            "",
            f"CREATE SCHEMA IF NOT EXISTS {qualified_schema};",
            "",
            rendered_statements,
            "",
        ]
    )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate the full RRLMS table-creation DDL script from the bootstrap source of truth."
    )
    parser.add_argument("--catalog", default="main", help="Target Databricks catalog.")
    parser.add_argument("--schema", default="rrlms", help="Target Databricks schema.")
    parser.add_argument(
        "--output",
        type=Path,
        default=DEFAULT_OUTPUT,
        help="Output path for the generated SQL file.",
    )
    args = parser.parse_args()

    sql_text = render_schema_sql(args.catalog, args.schema)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(sql_text, encoding="utf-8")

    print(f"Wrote schema DDL to {args.output}")


if __name__ == "__main__":
    main()
