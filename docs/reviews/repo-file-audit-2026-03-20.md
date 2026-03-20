# Repository File Audit

Breadcrumbs: docs > reviews > repository file audit

## Purpose

Record the current repo-wide file hygiene status against the enforced governance rules.

Generated at: `2026-03-20 17:34:29Z`

## Summary

- Total tracked files reviewed: `252`
- Passed: `229`
- Failed: `0`
- Exempt: `23`

## Full Inventory

| Path | Status | Code LOC | Limit | Issues | Notes |
|------|--------|----------|-------|--------|-------|
| `.github/workflows/playwright-e2e.yml` | EXEMPT | 0 | - | - | Managed format |
| `.gitignore` | EXEMPT | 0 | - | - | Unhandled format |
| `AGENTS.md` | PASS | 182 | - | - | - |
| `AZURE_DATABRICKS_ENVIRONMENT.md` | PASS | 412 | - | - | - |
| `DATABASE.md` | PASS | 174 | - | - | - |
| `FIGMA/README.md` | EXEMPT | 0 | - | - | Archive content |
| `FIGMA/server/database/schema.js` | EXEMPT | 0 | - | - | Archive content |
| `FIGMA/server/routes/audit.js` | EXEMPT | 0 | - | - | Archive content |
| `FIGMA/server/routes/catalog.js` | EXEMPT | 0 | - | - | Archive content |
| `FIGMA/server/routes/config.js` | EXEMPT | 0 | - | - | Archive content |
| `FIGMA/server/routes/submissions.js` | EXEMPT | 0 | - | - | Archive content |
| `FIGMA/server/routes/tasks.js` | EXEMPT | 0 | - | - | Archive content |
| `FIGMA/server/routes/workflows.js` | EXEMPT | 0 | - | - | Archive content |
| `FIGMA/server/server.js` | EXEMPT | 0 | - | - | Archive content |
| `PROTOTYPE_TO_FULL_APP_CONVERSION_PLAN.md` | PASS | 119 | - | - | - |
| `README.md` | PASS | 189 | - | - | - |
| `WORKFLOW_PROGRESSION.md` | PASS | 106 | - | - | - |
| `app.yaml` | EXEMPT | 0 | - | - | Managed format |
| `backend/__init__.py` | PASS | 0 | 150 | - | - |
| `backend/app/__init__.py` | PASS | 0 | 150 | - | - |
| `backend/app/api/__init__.py` | PASS | 0 | 250 | - | - |
| `backend/app/api/router.py` | PASS | 24 | 250 | - | - |
| `backend/app/config.py` | PASS | 9 | 150 | - | - |
| `backend/app/domain/__init__.py` | PASS | 0 | 150 | - | - |
| `backend/app/domain/constants.py` | PASS | 6 | 150 | - | - |
| `backend/app/lib/__init__.py` | PASS | 0 | 150 | - | - |
| `backend/app/lib/auth.py` | PASS | 14 | 150 | - | - |
| `backend/app/lib/identity_directory.py` | PASS | 126 | 150 | - | - |
| `backend/app/lib/tabular_exports.py` | PASS | 54 | 150 | - | - |
| `backend/app/lib/url_validation.py` | PASS | 83 | 150 | - | - |
| `backend/app/main.py` | PASS | 63 | 150 | - | - |
| `backend/app/repositories/__init__.py` | PASS | 2 | 200 | - | - |
| `backend/app/repositories/access_control.py` | PASS | 179 | 200 | - | - |
| `backend/app/repositories/admin.py` | PASS | 124 | 200 | - | - |
| `backend/app/repositories/base.py` | PASS | 113 | 200 | - | - |
| `backend/app/repositories/reports.py` | PASS | 155 | 200 | - | - |
| `backend/app/repositories/rrlms_repository.py` | PASS | 16 | 200 | - | - |
| `backend/app/repositories/submissions.py` | PASS | 172 | 200 | - | - |
| `backend/app/schemas/__init__.py` | PASS | 0 | 150 | - | - |
| `backend/app/schemas/requests.py` | PASS | 4 | 150 | - | - |
| `backend/app/schemas/responses.py` | PASS | 48 | 150 | - | - |
| `backend/app/services/__init__.py` | PASS | 0 | 200 | - | - |
| `backend/app/services/access_control_service.py` | PASS | 162 | 200 | - | - |
| `backend/app/services/admin_service.py` | PASS | 147 | 200 | - | - |
| `backend/app/services/analytics_service.py` | PASS | 164 | 200 | - | - |
| `backend/app/services/authorization_service.py` | PASS | 191 | 200 | - | - |
| `backend/app/services/catalog_service.py` | PASS | 37 | 200 | - | - |
| `backend/app/services/dev_seed.py` | PASS | 15 | 200 | - | - |
| `backend/app/services/genie_service.py` | PASS | 165 | 200 | - | - |
| `backend/app/services/notification_service.py` | PASS | 186 | 200 | - | - |
| `backend/app/services/rrlms_service.py` | PASS | 176 | 200 | - | - |
| `backend/app/services/submission_service.py` | PASS | 110 | 200 | - | - |
| `backend/app/services/support.py` | PASS | 24 | 200 | - | - |
| `backend/app/sql/README.md` | PASS | 37 | - | - | - |
| `backend/app/sql/__init__.py` | PASS | 0 | 200 | - | - |
| `backend/app/sql/bootstrap.py` | PASS | 13 | 200 | - | - |
| `backend/app/sql/ddl/create_all_tables.sql` | EXEMPT | 0 | - | - | Generated schema output |
| `backend/app/sql/queries/access_control/select_access_requests_by_requester.sql` | PASS | 19 | 80 | - | - |
| `backend/app/sql/queries/access_control/select_active_access_requests.sql` | PASS | 19 | 80 | - | - |
| `backend/app/sql/queries/access_control/select_active_role_assignments.sql` | PASS | 16 | 80 | - | - |
| `backend/app/sql/queries/access_control/select_active_user_agreements.sql` | PASS | 17 | 80 | - | - |
| `backend/app/sql/queries/access_control/select_user_agreement_acceptance_by_user.sql` | PASS | 14 | 80 | - | - |
| `backend/app/sql/queries/analytics/select_active_export_jobs.sql` | PASS | 14 | 80 | - | - |
| `backend/app/sql/queries/analytics/select_export_artifact_by_job.sql` | PASS | 12 | 80 | - | - |
| `backend/app/sql/queries/analytics/select_export_job_by_id.sql` | PASS | 13 | 80 | - | - |
| `backend/app/sql/queries/audit/select_all_audit_log.sql` | PASS | 14 | 80 | - | - |
| `backend/app/sql/queries/config/select_active_config_values.sql` | PASS | 13 | 80 | - | - |
| `backend/app/sql/queries/config/select_active_holidays.sql` | PASS | 13 | 80 | - | - |
| `backend/app/sql/queries/config/select_active_notification_events.sql` | PASS | 20 | 80 | - | - |
| `backend/app/sql/queries/config/select_active_notification_rules.sql` | PASS | 14 | 80 | - | - |
| `backend/app/sql/queries/config/select_active_role_scopes.sql` | PASS | 13 | 80 | - | - |
| `backend/app/sql/queries/config/select_active_sla_profiles.sql` | PASS | 13 | 80 | - | - |
| `backend/app/sql/queries/config/select_active_users.sql` | PASS | 11 | 80 | - | - |
| `backend/app/sql/queries/config/select_notification_event_by_id.sql` | PASS | 19 | 80 | - | - |
| `backend/app/sql/queries/email/select_active_email_templates.sql` | PASS | 15 | 80 | - | - |
| `backend/app/sql/queries/email/select_email_template_by_id.sql` | PASS | 14 | 80 | - | - |
| `backend/app/sql/queries/reports/select_active_query_text_by_report.sql` | PASS | 5 | 80 | - | - |
| `backend/app/sql/queries/reports/select_all_report_definitions.sql` | PASS | 27 | 80 | - | - |
| `backend/app/sql/queries/reports/select_layout_version_by_template.sql` | PASS | 3 | 80 | - | - |
| `backend/app/sql/queries/reports/select_report_comments_by_report.sql` | PASS | 12 | 80 | - | - |
| `backend/app/sql/queries/reports/select_report_definition_by_id.sql` | PASS | 27 | 80 | - | - |
| `backend/app/sql/queries/reports/select_report_layout_templates_by_report.sql` | PASS | 20 | 80 | - | - |
| `backend/app/sql/queries/reports/select_report_notes_by_report.sql` | PASS | 11 | 80 | - | - |
| `backend/app/sql/queries/reports/select_report_sql_queries_by_report.sql` | PASS | 12 | 80 | - | - |
| `backend/app/sql/queries/reports/select_report_storage_links_by_report.sql` | PASS | 12 | 80 | - | - |
| `backend/app/sql/queries/shared/deactivate_record_by_id.sql` | PASS | 3 | 80 | - | - |
| `backend/app/sql/queries/shared/insert_record.sql` | PASS | 2 | 80 | - | - |
| `backend/app/sql/queries/shared/select_count.sql` | PASS | 2 | 80 | - | - |
| `backend/app/sql/queries/shared/select_existing_id.sql` | PASS | 3 | 80 | - | - |
| `backend/app/sql/queries/shared/select_ids.sql` | PASS | 2 | 80 | - | - |
| `backend/app/sql/queries/shared/select_ids_by_parent.sql` | PASS | 3 | 80 | - | - |
| `backend/app/sql/queries/shared/update_record_by_id.sql` | PASS | 3 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_active_submission_actions.sql` | PASS | 14 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_active_submission_approvals.sql` | PASS | 15 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_active_submission_approvals_history.sql` | PASS | 14 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_active_submission_instance_by_id.sql` | PASS | 30 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_active_submission_instances.sql` | PASS | 31 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_active_submission_tasks.sql` | PASS | 15 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_actions_by_submission.sql` | PASS | 15 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_activity_by_submission.sql` | PASS | 11 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_approval_by_id_and_submission.sql` | PASS | 15 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_approvals_by_submission.sql` | PASS | 16 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_artifact_by_id_and_submission.sql` | PASS | 14 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_artifacts_by_submission.sql` | PASS | 15 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_comments_by_submission.sql` | PASS | 11 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_ids.sql` | PASS | 2 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_instance_by_id.sql` | PASS | 30 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_instance_lookup.sql` | PASS | 12 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_task_by_id_and_submission.sql` | PASS | 15 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_tasks_by_submission.sql` | PASS | 16 | 80 | - | - |
| `backend/app/sql/query_store.py` | PASS | 12 | 200 | - | - |
| `backend/app/sql/report_queries/annual_compliance_review_v1.sql` | PASS | 3 | 80 | - | - |
| `backend/app/sql/report_queries/claims_analysis_report_v1.sql` | PASS | 4 | 80 | - | - |
| `backend/app/sql/report_queries/monthly_enrollment_report_v1.sql` | PASS | 5 | 80 | - | - |
| `backend/app/sql/report_queries/monthly_enrollment_report_v2.sql` | PASS | 6 | 80 | - | - |
| `backend/app/sql/report_queries/provider_network_update_v1.sql` | PASS | 3 | 80 | - | - |
| `backend/app/sql/report_queries/quarterly_financial_summary_v1.sql` | PASS | 4 | 80 | - | - |
| `backend/app/sql/schemas/ADMIN_ACCESS_CONTROL.md` | PASS | 364 | - | - | - |
| `backend/app/sql/table_config.py` | PASS | 34 | 200 | - | - |
| `backend/app/sql/table_names.py` | PASS | 71 | 200 | - | - |
| `backend/tests/test_security_remediation.py` | PASS | 239 | 250 | - | - |
| `bundle_config_schema.json` | EXEMPT | 0 | - | - | Machine-managed artifact |
| `databricks.yml` | EXEMPT | 0 | - | - | Managed format |
| `docs/security/security-control-review-2026-03-18.md` | PASS | 277 | - | - | - |
| `docs/testing/playwright-coverage-matrix.md` | PASS | 60 | - | - | - |
| `guidelines/Guidelines.md` | PASS | 72 | - | - | - |
| `index.html` | EXEMPT | 0 | - | - | Managed format |
| `package-lock.json` | EXEMPT | 0 | - | - | Machine-managed artifact |
| `package.json` | EXEMPT | 0 | - | - | Managed format |
| `playwright.config.ts` | PASS | 28 | 150 | - | - |
| `postcss.config.mjs` | PASS | 1 | 150 | - | - |
| `public/favicon.svg` | EXEMPT | 0 | - | - | Managed format |
| `requirements.txt` | EXEMPT | 0 | - | - | Unhandled format |
| `resources/rrlms.app.yml` | EXEMPT | 0 | - | - | Managed format |
| `scripts/e2e/start-stack.mjs` | PASS | 92 | 150 | - | - |
| `scripts/generate_schema_sql.py` | PASS | 52 | 150 | - | - |
| `src/app/App.tsx` | PASS | 9 | 150 | - | - |
| `src/app/components/AccessDenied.tsx` | PASS | 96 | 200 | - | - |
| `src/app/components/AppThemeProvider.tsx` | PASS | 10 | 200 | - | - |
| `src/app/components/ERROR_HANDLING_README.md` | PASS | 267 | - | - | - |
| `src/app/components/EmailTemplateDesigner.tsx` | PASS | 8 | 200 | - | - |
| `src/app/components/ErrorBoundary.tsx` | PASS | 57 | 200 | - | - |
| `src/app/components/Footer.tsx` | PASS | 16 | 200 | - | - |
| `src/app/components/LOADING_README.md` | PASS | 213 | - | - | - |
| `src/app/components/Layout.tsx` | PASS | 194 | 200 | - | - |
| `src/app/components/SPLASH_README.md` | PASS | 94 | - | - | - |
| `src/app/components/Splash.tsx` | PASS | 98 | 200 | - | - |
| `src/app/components/UserAgreementModal.tsx` | PASS | 21 | 200 | - | - |
| `src/app/components/figma/ImageWithFallback.tsx` | PASS | 14 | 200 | - | - |
| `src/app/components/genie/GenieDrawer.tsx` | PASS | 200 | 200 | - | - |
| `src/app/components/layout/HelpGuideDialog.tsx` | PASS | 167 | 200 | - | - |
| `src/app/components/layout/SidebarAccountMenu.tsx` | PASS | 141 | 200 | - | - |
| `src/app/components/layout/UserAgreementDialog.tsx` | PASS | 126 | 200 | - | - |
| `src/app/components/ui/LoadingScreen.tsx` | PASS | 17 | 200 | - | - |
| `src/app/components/ui/LoadingSpinner.tsx` | PASS | 32 | 200 | - | - |
| `src/app/components/ui/accordion.tsx` | PASS | 40 | 200 | - | - |
| `src/app/components/ui/alert-dialog.tsx` | PASS | 99 | 200 | - | - |
| `src/app/components/ui/alert.tsx` | PASS | 40 | 200 | - | - |
| `src/app/components/ui/aspect-ratio.tsx` | PASS | 7 | 200 | - | - |
| `src/app/components/ui/avatar.tsx` | PASS | 33 | 200 | - | - |
| `src/app/components/ui/badge.tsx` | PASS | 31 | 200 | - | - |
| `src/app/components/ui/breadcrumb.tsx` | PASS | 68 | 200 | - | - |
| `src/app/components/ui/button.tsx` | PASS | 42 | 200 | - | - |
| `src/app/components/ui/calendar.tsx` | PASS | 60 | 200 | - | - |
| `src/app/components/ui/card.tsx` | PASS | 51 | 200 | - | - |
| `src/app/components/ui/carousel.tsx` | PASS | 165 | 200 | - | - |
| `src/app/components/ui/chart.tsx` | PASS | 4 | 200 | - | - |
| `src/app/components/ui/checkbox.tsx` | PASS | 18 | 200 | - | - |
| `src/app/components/ui/collapsible.tsx` | PASS | 19 | 200 | - | - |
| `src/app/components/ui/command.tsx` | PASS | 113 | 200 | - | - |
| `src/app/components/ui/context-menu.tsx` | PASS | 161 | 200 | - | - |
| `src/app/components/ui/dialog.tsx` | PASS | 82 | 200 | - | - |
| `src/app/components/ui/drawer.tsx` | PASS | 83 | 200 | - | - |
| `src/app/components/ui/dropdown-menu.tsx` | PASS | 164 | 200 | - | - |
| `src/app/components/ui/form.tsx` | PASS | 108 | 200 | - | - |
| `src/app/components/ui/hover-card.tsx` | PASS | 28 | 200 | - | - |
| `src/app/components/ui/input-otp.tsx` | PASS | 46 | 200 | - | - |
| `src/app/components/ui/input.tsx` | PASS | 13 | 200 | - | - |
| `src/app/components/ui/label.tsx` | PASS | 15 | 200 | - | - |
| `src/app/components/ui/menubar.tsx` | PASS | 180 | 200 | - | - |
| `src/app/components/ui/navigation-menu.tsx` | PASS | 107 | 200 | - | - |
| `src/app/components/ui/pagination.tsx` | PASS | 80 | 200 | - | - |
| `src/app/components/ui/popover.tsx` | PASS | 31 | 200 | - | - |
| `src/app/components/ui/progress.tsx` | PASS | 19 | 200 | - | - |
| `src/app/components/ui/radio-group.tsx` | PASS | 26 | 200 | - | - |
| `src/app/components/ui/resizable.tsx` | PASS | 34 | 200 | - | - |
| `src/app/components/ui/scroll-area.tsx` | PASS | 35 | 200 | - | - |
| `src/app/components/ui/select.tsx` | PASS | 116 | 200 | - | - |
| `src/app/components/ui/separator.tsx` | PASS | 19 | 200 | - | - |
| `src/app/components/ui/sheet.tsx` | PASS | 87 | 200 | - | - |
| `src/app/components/ui/sidebar.tsx` | PASS | 25 | 200 | - | - |
| `src/app/components/ui/skeleton.tsx` | PASS | 30 | 200 | - | - |
| `src/app/components/ui/slider.tsx` | PASS | 41 | 200 | - | - |
| `src/app/components/ui/sonner.tsx` | PASS | 15 | 200 | - | - |
| `src/app/components/ui/switch.tsx` | PASS | 18 | 200 | - | - |
| `src/app/components/ui/table.tsx` | PASS | 65 | 200 | - | - |
| `src/app/components/ui/tabs.tsx` | PASS | 41 | 200 | - | - |
| `src/app/components/ui/textarea.tsx` | PASS | 10 | 200 | - | - |
| `src/app/components/ui/toggle-group.tsx` | PASS | 50 | 200 | - | - |
| `src/app/components/ui/toggle.tsx` | PASS | 31 | 200 | - | - |
| `src/app/components/ui/tooltip.tsx` | PASS | 36 | 200 | - | - |
| `src/app/components/ui/use-mobile.ts` | PASS | 14 | 200 | - | - |
| `src/app/components/ui/utils.ts` | PASS | 4 | 200 | - | - |
| `src/app/components/user-agreements/UserAgreementDocument.tsx` | PASS | 31 | 200 | - | - |
| `src/app/lib/accessPolicy.tsx` | PASS | 72 | 150 | - | - |
| `src/app/lib/analyticsModels.ts` | PASS | 3 | 150 | - | - |
| `src/app/lib/api.ts` | PASS | 45 | 150 | - | - |
| `src/app/lib/domain.ts` | PASS | 44 | 150 | - | - |
| `src/app/lib/download.ts` | PASS | 49 | 150 | - | - |
| `src/app/lib/emailTemplateRendering.tsx` | PASS | 3 | 150 | - | - |
| `src/app/lib/genieApi.ts` | PASS | 63 | 150 | - | - |
| `src/app/lib/rrlmsApi.ts` | PASS | 7 | 150 | - | - |
| `src/app/lib/rrlmsModels.ts` | PASS | 13 | 150 | - | - |
| `src/app/lib/submissionSla.ts` | PASS | 43 | 150 | - | - |
| `src/app/pages/AdminConfig.tsx` | PASS | 100 | 250 | - | - |
| `src/app/pages/Analytics.tsx` | PASS | 114 | 250 | - | - |
| `src/app/pages/ApprovalHistory.tsx` | PASS | 153 | 250 | - | - |
| `src/app/pages/ApprovalInbox.tsx` | PASS | 101 | 250 | - | - |
| `src/app/pages/AuditLog.tsx` | PASS | 133 | 250 | - | - |
| `src/app/pages/Dashboard.tsx` | PASS | 125 | 250 | - | - |
| `src/app/pages/EmailTemplates.tsx` | PASS | 228 | 250 | - | - |
| `src/app/pages/ErrorPage.tsx` | PASS | 79 | 250 | - | - |
| `src/app/pages/NotFound.tsx` | PASS | 22 | 250 | - | - |
| `src/app/pages/ReportCatalog.tsx` | PASS | 161 | 250 | - | - |
| `src/app/pages/ReportCatalogForm.tsx` | PASS | 112 | 250 | - | - |
| `src/app/pages/Reports.tsx` | PASS | 81 | 250 | - | - |
| `src/app/pages/ReportsAnalytics.tsx` | PASS | 3 | 250 | - | - |
| `src/app/pages/SubmissionDetail.tsx` | PASS | 193 | 250 | - | - |
| `src/app/pages/SubmissionQueue.tsx` | PASS | 210 | 250 | - | - |
| `src/app/pages/index.ts` | PASS | 14 | 250 | - | - |
| `src/app/routes.tsx` | PASS | 55 | 250 | - | - |
| `src/main.tsx` | PASS | 5 | 150 | - | - |
| `src/styles/email-designer.css` | PASS | 27 | 150 | - | - |
| `src/styles/fonts.css` | PASS | 0 | 150 | - | - |
| `src/styles/index.css` | PASS | 3 | 150 | - | - |
| `src/styles/tailwind.css` | PASS | 3 | 150 | - | - |
| `src/styles/theme.css` | PASS | 43 | 150 | - | - |
| `start-local-testing.bat` | EXEMPT | 0 | - | - | Managed format |
| `tests/e2e/admin-config.spec.ts` | PASS | 97 | 250 | - | - |
| `tests/e2e/audit-approval-history.spec.ts` | PASS | 39 | 250 | - | - |
| `tests/e2e/dashboard-analytics.spec.ts` | PASS | 33 | 250 | - | - |
| `tests/e2e/email-templates.spec.ts` | PASS | 75 | 250 | - | - |
| `tests/e2e/fixtures/actors.ts` | PASS | 29 | 250 | - | - |
| `tests/e2e/report-catalog.spec.ts` | PASS | 141 | 250 | - | - |
| `tests/e2e/reports.spec.ts` | PASS | 28 | 250 | - | - |
| `tests/e2e/shell-navigation.spec.ts` | PASS | 82 | 250 | - | - |
| `tests/e2e/submission-queue.spec.ts` | PASS | 24 | 250 | - | - |
| `tests/e2e/submission-workflow.spec.ts` | PASS | 245 | 250 | - | - |
| `tests/e2e/support/actors.ts` | PASS | 47 | 250 | - | - |
| `tests/e2e/support/app.ts` | PASS | 55 | 250 | - | - |
| `tsconfig.json` | EXEMPT | 0 | - | - | Managed format |
| `vite.config.ts` | PASS | 18 | 150 | - | - |
