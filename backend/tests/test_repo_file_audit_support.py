"""
Breadcrumbs: backend > tests > repo file audit support
Purpose: Verify repo audit rule helpers preserve the intended exemptions for generated artifacts.
Public contract: Covers the audit-support rule classification used by the repo-wide governance audit.
"""
from __future__ import annotations

from pathlib import Path
from unittest import TestCase

from scripts.repo_file_audit_support import rule_for_path


class RepoFileAuditSupportTests(TestCase):
    def test_generated_schema_output_is_exempt(self) -> None:
        profile = rule_for_path(Path("backend/app/sql/ddl/create_all_tables.sql"))

        self.assertEqual(profile.kind, "exempt")
        self.assertEqual(profile.exempt_reason, "Generated schema output")
