# Breadcrumbs: backend > app > sql > bootstrap
# Purpose: Compose the SQL bootstrap statements from smaller domain-specific modules.
# Public contract: Exports build_bootstrap_statements for repository startup and schema provisioning flows.
from __future__ import annotations

from collections.abc import Callable

from .bootstrap_access import build_access_bootstrap_statements
from .bootstrap_exports import build_export_bootstrap_statements
from .bootstrap_reporting import build_reporting_bootstrap_statements
from .bootstrap_submissions import build_submission_bootstrap_statements


def build_bootstrap_statements(qualify: Callable[[str], str]) -> list[str]:
    return [
        *build_access_bootstrap_statements(qualify),
        *build_reporting_bootstrap_statements(qualify),
        *build_submission_bootstrap_statements(qualify),
        *build_export_bootstrap_statements(qualify),
    ]
