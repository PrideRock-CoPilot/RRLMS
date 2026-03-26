# Breadcrumbs: backend > app > sql > bootstrap submissions
# Purpose: Compose submission-domain bootstrap DDL from workflow and approval-focused modules.
# Public contract: Exports build_submission_bootstrap_statements used by the bootstrap entrypoint.
from __future__ import annotations

from collections.abc import Callable

from .bootstrap_submission_approvals import build_submission_approval_bootstrap_statements
from .bootstrap_submission_core import build_submission_core_bootstrap_statements
from .bootstrap_submission_governance import build_submission_governance_bootstrap_statements


# Section: submission bootstrap composition

def build_submission_bootstrap_statements(qualify: Callable[[str], str]) -> list[str]:
    return [
        *build_submission_core_bootstrap_statements(qualify),
        *build_submission_governance_bootstrap_statements(qualify),
        *build_submission_approval_bootstrap_statements(qualify),
    ]


__all__ = ["build_submission_bootstrap_statements"]
