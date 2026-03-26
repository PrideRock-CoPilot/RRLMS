# Breadcrumbs: backend > app > sql > bootstrap
# Purpose: Compose the SQL bootstrap statements from smaller domain-specific modules.
# Public contract: Exports build_bootstrap_statements for repository startup and schema provisioning flows.
from __future__ import annotations

from collections.abc import Callable

from .bootstrap_access import build_access_bootstrap_statements
from .bootstrap_exports import build_export_bootstrap_statements
from .bootstrap_requests import build_request_bootstrap_statements
from .bootstrap_reporting import build_reporting_bootstrap_statements
from .bootstrap_submissions import build_submission_bootstrap_statements


def build_bootstrap_statements(
    qualify: Callable[[str], str],
    *,
    enable_databricks_column_defaults: bool = False,
) -> list[str]:
    statements = [
        *build_access_bootstrap_statements(qualify),
        *build_request_bootstrap_statements(qualify),
        *build_reporting_bootstrap_statements(qualify),
        *build_submission_bootstrap_statements(qualify),
        *build_export_bootstrap_statements(qualify),
    ]
    if not enable_databricks_column_defaults:
        return statements
    return [_with_databricks_column_defaults(statement) for statement in statements]


def _with_databricks_column_defaults(statement: str) -> str:
    statement_text = statement.rstrip()
    if "CREATE TABLE" not in statement_text.upper():
        return statement_text
    if "TBLPROPERTIES" in statement_text.upper():
        return statement_text
    return (
        f"{statement_text}\n"
        "        TBLPROPERTIES ('delta.feature.allowColumnDefaults' = 'supported')\n"
    )
