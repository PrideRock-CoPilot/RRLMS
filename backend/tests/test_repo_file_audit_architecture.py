"""
Breadcrumbs: backend > tests > repo file audit architecture
Purpose: Verify repo audit architecture checks keep SQL, auth, mail, and frontend API boundaries centralized.
Public contract: Covers architecture_failures so repo governance catches boundary bypasses before they spread.
"""
from __future__ import annotations

from pathlib import Path
from unittest import TestCase

from scripts.repo_file_audit_architecture import architecture_failures


class RepoFileAuditArchitectureTests(TestCase):
    def test_service_raw_sql_helper_usage_fails(self) -> None:
        failures = architecture_failures(
            Path("backend/app/services/example.py"),
            "rows = self.repository._fetch_all_sql('demo.sql')",
        )

        self.assertIn("SQL_BOUNDARY_BYPASS", failures)

    def test_auth_headers_outside_auth_modules_fail(self) -> None:
        failures = architecture_failures(
            Path("backend/app/services/example.py"),
            'token = request.headers.get("x-forwarded-access-token")',
        )

        self.assertIn("AUTH_HEADER_BYPASS", failures)

    def test_mail_transport_imports_outside_delivery_fail(self) -> None:
        failures = architecture_failures(
            Path("backend/app/services/example.py"),
            "import smtplib\nfrom email.message import EmailMessage\n",
        )

        self.assertIn("MAIL_DELIVERY_BYPASS", failures)

    def test_frontend_api_request_outside_shared_client_fails(self) -> None:
        failures = architecture_failures(
            Path("src/app/features/example/useThing.ts"),
            'return apiRequest("/api/demo")',
        )

        self.assertIn("API_CLIENT_BYPASS", failures)
