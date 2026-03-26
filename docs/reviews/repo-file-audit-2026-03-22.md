# Repository File Audit

Breadcrumbs: docs > reviews > repository file audit

## Purpose

Record the current repo-wide file hygiene status against the enforced governance rules.

Generated at: `2026-03-22 23:34:06Z`

## Summary

- Total tracked files reviewed: `510`
- Passed: `459`
- Failed: `23`
- Exempt: `28`

## Failed Files

| Path | Code LOC | Limit | Issues |
|------|----------|-------|--------|
| `docs/insight/end to end reporting.md` | 274 | - | MISSING_BREADCRUMBS, MISSING_HEADER |
| `scripts/update-tags.ps1` | 39 | 150 | MISSING_BREADCRUMBS, MISSING_HEADER |
| `src/app/features/admin-config/AdminConfigApprovalPoliciesTab.tsx` | 126 | 200 | MISSING_SECTION_COMMENTS |
| `src/app/features/admin-config/adminConfigTabState.ts` | 228 | 200 | LOC_LIMIT |
| `src/app/features/report-catalog/ReportCatalogDatePicker.tsx` | 69 | 200 | MISSING_BREADCRUMBS, MISSING_HEADER |
| `src/app/features/report-catalog/ReportCatalogLayoutTab.tsx` | 241 | 200 | LOC_LIMIT, MISSING_BREADCRUMBS, MISSING_HEADER, MISSING_SECTION_COMMENTS |
| `src/app/features/report-catalog/ReportCatalogNotesTab.tsx` | 53 | 200 | MISSING_BREADCRUMBS, MISSING_HEADER |
| `src/app/features/report-catalog/ReportCatalogScheduleTab.tsx` | 158 | 200 | MISSING_BREADCRUMBS, MISSING_HEADER, MISSING_SECTION_COMMENTS |
| `src/app/features/report-catalog/ReportCatalogSqlTab.tsx` | 75 | 200 | MISSING_BREADCRUMBS, MISSING_HEADER |
| `src/app/features/report-catalog/ReportCatalogStorageTab.tsx` | 70 | 200 | MISSING_BREADCRUMBS, MISSING_HEADER |
| `src/app/features/report-catalog/ReportCatalogWorkflowTab.tsx` | 214 | 200 | LOC_LIMIT, MISSING_SECTION_COMMENTS |
| `src/app/features/report-catalog/reportCatalogFormLayoutActions.ts` | 121 | 200 | MISSING_SECTION_COMMENTS |
| `src/app/features/report-catalog/reportCatalogFormUtils.ts` | 184 | 200 | MISSING_BREADCRUMBS, MISSING_HEADER, MISSING_SECTION_COMMENTS |
| `src/app/features/report-catalog/reportCatalogFormWorkflowActions.ts` | 125 | 200 | MISSING_SECTION_COMMENTS |
| `src/app/features/report-catalog/useReportCatalogFormLoader.ts` | 257 | 200 | LOC_LIMIT |
| `src/app/features/submission-detail/SubmissionWorkflowTab.tsx` | 179 | 200 | MISSING_SECTION_COMMENTS |
| `src/app/features/submission-detail/submissionDetailModels.ts` | 153 | 200 | MISSING_SECTION_COMMENTS |
| `src/app/features/submission-detail/useSubmissionDetailPage.ts` | 240 | 200 | LOC_LIMIT |
| `src/app/lib/rrlms-models/adminMappers.ts` | 171 | 150 | LOC_LIMIT, MISSING_SECTION_COMMENTS |
| `src/app/lib/rrlms-models/catalogTypes.ts` | 157 | 150 | LOC_LIMIT, MISSING_SECTION_COMMENTS |
| `src/app/lib/rrlms-models/submissionMappers.ts` | 230 | 150 | LOC_LIMIT, MISSING_SECTION_COMMENTS |
| `src/app/lib/rrlms-models/submissionTypes.ts` | 183 | 150 | LOC_LIMIT, MISSING_SECTION_COMMENTS |
| `tests/e2e/submission-workflow.spec.ts` | 286 | 250 | LOC_LIMIT |

## Full Inventory

| Path | Status | Code LOC | Limit | Issues | Notes |
|------|--------|----------|-------|--------|-------|
| `docs/insight/end to end reporting.md` | FAIL | 274 | - | MISSING_BREADCRUMBS, MISSING_HEADER | - |
| `scripts/update-tags.ps1` | FAIL | 39 | 150 | MISSING_BREADCRUMBS, MISSING_HEADER | - |
| `src/app/features/admin-config/AdminConfigApprovalPoliciesTab.tsx` | FAIL | 126 | 200 | MISSING_SECTION_COMMENTS | - |
| `src/app/features/admin-config/adminConfigTabState.ts` | FAIL | 228 | 200 | LOC_LIMIT | - |
| `src/app/features/report-catalog/ReportCatalogDatePicker.tsx` | FAIL | 69 | 200 | MISSING_BREADCRUMBS, MISSING_HEADER | - |
| `src/app/features/report-catalog/ReportCatalogLayoutTab.tsx` | FAIL | 241 | 200 | LOC_LIMIT, MISSING_BREADCRUMBS, MISSING_HEADER, MISSING_SECTION_COMMENTS | - |
| `src/app/features/report-catalog/ReportCatalogNotesTab.tsx` | FAIL | 53 | 200 | MISSING_BREADCRUMBS, MISSING_HEADER | - |
| `src/app/features/report-catalog/ReportCatalogScheduleTab.tsx` | FAIL | 158 | 200 | MISSING_BREADCRUMBS, MISSING_HEADER, MISSING_SECTION_COMMENTS | - |
| `src/app/features/report-catalog/ReportCatalogSqlTab.tsx` | FAIL | 75 | 200 | MISSING_BREADCRUMBS, MISSING_HEADER | - |
| `src/app/features/report-catalog/ReportCatalogStorageTab.tsx` | FAIL | 70 | 200 | MISSING_BREADCRUMBS, MISSING_HEADER | - |
| `src/app/features/report-catalog/ReportCatalogWorkflowTab.tsx` | FAIL | 214 | 200 | LOC_LIMIT, MISSING_SECTION_COMMENTS | - |
| `src/app/features/report-catalog/reportCatalogFormLayoutActions.ts` | FAIL | 121 | 200 | MISSING_SECTION_COMMENTS | - |
| `src/app/features/report-catalog/reportCatalogFormUtils.ts` | FAIL | 184 | 200 | MISSING_BREADCRUMBS, MISSING_HEADER, MISSING_SECTION_COMMENTS | - |
| `src/app/features/report-catalog/reportCatalogFormWorkflowActions.ts` | FAIL | 125 | 200 | MISSING_SECTION_COMMENTS | - |
| `src/app/features/report-catalog/useReportCatalogFormLoader.ts` | FAIL | 257 | 200 | LOC_LIMIT | - |
| `src/app/features/submission-detail/SubmissionWorkflowTab.tsx` | FAIL | 179 | 200 | MISSING_SECTION_COMMENTS | - |
| `src/app/features/submission-detail/submissionDetailModels.ts` | FAIL | 153 | 200 | MISSING_SECTION_COMMENTS | - |
| `src/app/features/submission-detail/useSubmissionDetailPage.ts` | FAIL | 240 | 200 | LOC_LIMIT | - |
| `src/app/lib/rrlms-models/adminMappers.ts` | FAIL | 171 | 150 | LOC_LIMIT, MISSING_SECTION_COMMENTS | - |
| `src/app/lib/rrlms-models/catalogTypes.ts` | FAIL | 157 | 150 | LOC_LIMIT, MISSING_SECTION_COMMENTS | - |
| `src/app/lib/rrlms-models/submissionMappers.ts` | FAIL | 230 | 150 | LOC_LIMIT, MISSING_SECTION_COMMENTS | - |
| `src/app/lib/rrlms-models/submissionTypes.ts` | FAIL | 183 | 150 | LOC_LIMIT, MISSING_SECTION_COMMENTS | - |
| `tests/e2e/submission-workflow.spec.ts` | FAIL | 286 | 250 | LOC_LIMIT | - |
| `.databricks/bundle/dev/vscode.bundlevars.json` | EXEMPT | 0 | - | - | Generated or local artifact |
| `.databricks/bundle/dev/vscode.overrides.json` | EXEMPT | 0 | - | - | Generated or local artifact |
| `.github/workflows/playwright-e2e.yml` | EXEMPT | 0 | - | - | Managed format |
| `.gitignore` | EXEMPT | 0 | - | - | Unhandled format |
| `.vscode/extensions.json` | EXEMPT | 0 | - | - | Generated or local artifact |
| `.vscode/settings.json` | EXEMPT | 0 | - | - | Generated or local artifact |
| `.vscode/tasks.json` | EXEMPT | 0 | - | - | Generated or local artifact |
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
| `backend/app/api/access_routes.py` | PASS | 31 | 250 | - | - |
| `backend/app/api/analytics_routes.py` | PASS | 59 | 250 | - | - |
| `backend/app/api/catalog_routes.py` | PASS | 85 | 250 | - | - |
| `backend/app/api/config_routes.py` | PASS | 154 | 250 | - | - |
| `backend/app/api/email_routes.py` | PASS | 44 | 250 | - | - |
| `backend/app/api/genie_routes.py` | PASS | 45 | 250 | - | - |
| `backend/app/api/response_helpers.py` | PASS | 15 | 250 | - | - |
| `backend/app/api/review_routes.py` | PASS | 69 | 250 | - | - |
| `backend/app/api/route_context.py` | PASS | 21 | 250 | - | - |
| `backend/app/api/router.py` | PASS | 24 | 250 | - | - |
| `backend/app/api/submission_routes.py` | PASS | 224 | 250 | - | - |
| `backend/app/config.py` | PASS | 9 | 150 | - | - |
| `backend/app/config_models.py` | PASS | 49 | 150 | - | - |
| `backend/app/config_runtime.py` | PASS | 122 | 150 | - | - |
| `backend/app/domain/__init__.py` | PASS | 0 | 150 | - | - |
| `backend/app/domain/access_constants.py` | PASS | 28 | 150 | - | - |
| `backend/app/domain/approval_runtime_constants.py` | PASS | 102 | 150 | - | - |
| `backend/app/domain/constants.py` | PASS | 6 | 150 | - | - |
| `backend/app/domain/notification_constants.py` | PASS | 46 | 150 | - | - |
| `backend/app/domain/reporting_constants.py` | PASS | 64 | 150 | - | - |
| `backend/app/domain/role_constants.py` | PASS | 24 | 150 | - | - |
| `backend/app/domain/submission_action_constants.py` | PASS | 20 | 150 | - | - |
| `backend/app/lib/__init__.py` | PASS | 0 | 150 | - | - |
| `backend/app/lib/auth.py` | PASS | 14 | 150 | - | - |
| `backend/app/lib/auth_identity.py` | PASS | 82 | 150 | - | - |
| `backend/app/lib/auth_models.py` | PASS | 98 | 150 | - | - |
| `backend/app/lib/auth_scope_parsing.py` | PASS | 69 | 150 | - | - |
| `backend/app/lib/auth_service_locator.py` | PASS | 17 | 150 | - | - |
| `backend/app/lib/databricks_runtime.py` | PASS | 51 | 150 | - | - |
| `backend/app/lib/databricks_sql_gateway.py` | PASS | 145 | 150 | - | - |
| `backend/app/lib/identity_directory.py` | PASS | 126 | 150 | - | - |
| `backend/app/lib/identity_directory_models.py` | PASS | 60 | 150 | - | - |
| `backend/app/lib/tabular_export_pdf.py` | PASS | 63 | 150 | - | - |
| `backend/app/lib/tabular_export_xlsx.py` | PASS | 88 | 150 | - | - |
| `backend/app/lib/tabular_exports.py` | PASS | 54 | 150 | - | - |
| `backend/app/lib/url_validation.py` | PASS | 83 | 150 | - | - |
| `backend/app/main.py` | PASS | 63 | 150 | - | - |
| `backend/app/ops/__init__.py` | PASS | 0 | 150 | - | - |
| `backend/app/ops/runtime_bootstrap.py` | PASS | 8 | 150 | - | - |
| `backend/app/ops/runtime_seed.py` | PASS | 99 | 150 | - | - |
| `backend/app/repositories/__init__.py` | PASS | 2 | 200 | - | - |
| `backend/app/repositories/access_control.py` | PASS | 179 | 200 | - | - |
| `backend/app/repositories/admin.py` | PASS | 124 | 200 | - | - |
| `backend/app/repositories/admin_audit_analytics.py` | PASS | 168 | 200 | - | - |
| `backend/app/repositories/admin_config_queries.py` | PASS | 162 | 200 | - | - |
| `backend/app/repositories/admin_dashboard.py` | PASS | 48 | 200 | - | - |
| `backend/app/repositories/admin_email_templates.py` | PASS | 74 | 200 | - | - |
| `backend/app/repositories/admin_exports.py` | PASS | 82 | 200 | - | - |
| `backend/app/repositories/admin_mutations.py` | PASS | 148 | 200 | - | - |
| `backend/app/repositories/approval_runtime.py` | PASS | 121 | 200 | - | - |
| `backend/app/repositories/approval_runtime_mutations.py` | PASS | 176 | 200 | - | - |
| `backend/app/repositories/approval_runtime_queries.py` | PASS | 176 | 200 | - | - |
| `backend/app/repositories/base.py` | PASS | 113 | 200 | - | - |
| `backend/app/repositories/base_bootstrap.py` | PASS | 81 | 200 | - | - |
| `backend/app/repositories/base_client.py` | PASS | 118 | 200 | - | - |
| `backend/app/repositories/base_records.py` | PASS | 122 | 200 | - | - |
| `backend/app/repositories/base_runtime.py` | PASS | 28 | 200 | - | - |
| `backend/app/repositories/report_collection_sync.py` | PASS | 53 | 200 | - | - |
| `backend/app/repositories/report_mutations.py` | PASS | 183 | 200 | - | - |
| `backend/app/repositories/reports.py` | PASS | 155 | 200 | - | - |
| `backend/app/repositories/rrlms_repository.py` | PASS | 16 | 200 | - | - |
| `backend/app/repositories/submission_activity.py` | PASS | 25 | 200 | - | - |
| `backend/app/repositories/submission_mutations.py` | PASS | 188 | 200 | - | - |
| `backend/app/repositories/submission_queries.py` | PASS | 141 | 200 | - | - |
| `backend/app/repositories/submissions.py` | PASS | 189 | 200 | - | - |
| `backend/app/schemas/__init__.py` | PASS | 0 | 150 | - | - |
| `backend/app/schemas/admin_requests.py` | PASS | 98 | 150 | - | - |
| `backend/app/schemas/catalog_requests.py` | PASS | 38 | 150 | - | - |
| `backend/app/schemas/request_base.py` | PASS | 4 | 150 | - | - |
| `backend/app/schemas/requests.py` | PASS | 4 | 150 | - | - |
| `backend/app/schemas/responses.py` | PASS | 48 | 150 | - | - |
| `backend/app/schemas/submission_requests.py` | PASS | 64 | 150 | - | - |
| `backend/app/services/__init__.py` | PASS | 0 | 200 | - | - |
| `backend/app/services/access_control_agreements.py` | PASS | 50 | 200 | - | - |
| `backend/app/services/access_control_mappers.py` | PASS | 54 | 200 | - | - |
| `backend/app/services/access_control_service.py` | PASS | 162 | 200 | - | - |
| `backend/app/services/admin_service.py` | PASS | 147 | 200 | - | - |
| `backend/app/services/analytics_export_rows.py` | PASS | 47 | 200 | - | - |
| `backend/app/services/analytics_models.py` | PASS | 35 | 200 | - | - |
| `backend/app/services/analytics_report_payloads.py` | PASS | 193 | 200 | - | - |
| `backend/app/services/analytics_service.py` | PASS | 170 | 200 | - | - |
| `backend/app/services/analytics_submission_filters.py` | PASS | 137 | 200 | - | - |
| `backend/app/services/approval_automation_service.py` | PASS | 74 | 200 | - | - |
| `backend/app/services/approval_runtime_backfill.py` | PASS | 4 | 200 | - | - |
| `backend/app/services/approval_runtime_backfill_helpers.py` | PASS | 119 | 200 | - | - |
| `backend/app/services/approval_runtime_models.py` | PASS | 189 | 200 | - | - |
| `backend/app/services/approval_runtime_resolution.py` | PASS | 95 | 200 | - | - |
| `backend/app/services/approval_runtime_service.py` | PASS | 47 | 200 | - | - |
| `backend/app/services/authorization_access.py` | PASS | 97 | 200 | - | - |
| `backend/app/services/authorization_cache.py` | PASS | 45 | 200 | - | - |
| `backend/app/services/authorization_resolution.py` | PASS | 104 | 200 | - | - |
| `backend/app/services/authorization_role_data.py` | PASS | 85 | 200 | - | - |
| `backend/app/services/authorization_service.py` | PASS | 191 | 200 | - | - |
| `backend/app/services/catalog_service.py` | PASS | 37 | 200 | - | - |
| `backend/app/services/dev_seed.py` | PASS | 15 | 200 | - | - |
| `backend/app/services/dev_seed_access_payloads.py` | PASS | 67 | 200 | - | - |
| `backend/app/services/dev_seed_reporting_payloads.py` | PASS | 38 | 200 | - | - |
| `backend/app/services/dev_seed_submission_payloads.py` | PASS | 52 | 200 | - | - |
| `backend/app/services/dev_seed_support.py` | PASS | 87 | 200 | - | - |
| `backend/app/services/genie_payloads.py` | PASS | 97 | 200 | - | - |
| `backend/app/services/genie_query_preview.py` | PASS | 70 | 200 | - | - |
| `backend/app/services/genie_service.py` | PASS | 165 | 200 | - | - |
| `backend/app/services/notification_delivery.py` | PASS | 64 | 200 | - | - |
| `backend/app/services/notification_service.py` | PASS | 186 | 200 | - | - |
| `backend/app/services/review_link_service.py` | PASS | 72 | 200 | - | - |
| `backend/app/services/rrlms_service.py` | PASS | 176 | 200 | - | - |
| `backend/app/services/rrlms_service_admin.py` | PASS | 70 | 200 | - | - |
| `backend/app/services/submission_enrichment.py` | PASS | 25 | 200 | - | - |
| `backend/app/services/submission_record_builders.py` | PASS | 154 | 200 | - | - |
| `backend/app/services/submission_service.py` | PASS | 101 | 200 | - | - |
| `backend/app/services/submission_service_lifecycle.py` | PASS | 85 | 200 | - | - |
| `backend/app/services/submission_service_packages.py` | PASS | 25 | 200 | - | - |
| `backend/app/services/submission_service_reads.py` | PASS | 153 | 200 | - | - |
| `backend/app/services/submission_service_sla.py` | PASS | 93 | 200 | - | - |
| `backend/app/services/submission_service_start.py` | PASS | 161 | 200 | - | - |
| `backend/app/services/submission_timeline.py` | PASS | 143 | 200 | - | - |
| `backend/app/services/submission_workflow.py` | PASS | 113 | 200 | - | - |
| `backend/app/services/support.py` | PASS | 24 | 200 | - | - |
| `backend/app/sql/README.md` | PASS | 37 | - | - | - |
| `backend/app/sql/__init__.py` | PASS | 0 | 200 | - | - |
| `backend/app/sql/bootstrap.py` | PASS | 13 | 200 | - | - |
| `backend/app/sql/bootstrap_access.py` | PASS | 159 | 200 | - | - |
| `backend/app/sql/bootstrap_exports.py` | PASS | 40 | 200 | - | - |
| `backend/app/sql/bootstrap_reporting.py` | PASS | 89 | 200 | - | - |
| `backend/app/sql/bootstrap_submissions.py` | PASS | 10 | 200 | - | - |
| `backend/app/sql/ddl/create_all_tables.sql` | EXEMPT | 0 | - | - | Generated schema output |
| `backend/app/sql/queries/access_control/select_access_requests_by_requester.sql` | PASS | 19 | 80 | - | - |
| `backend/app/sql/queries/access_control/select_active_access_requests.sql` | PASS | 19 | 80 | - | - |
| `backend/app/sql/queries/access_control/select_active_role_assignments.sql` | PASS | 16 | 80 | - | - |
| `backend/app/sql/queries/access_control/select_active_user_agreements.sql` | PASS | 17 | 80 | - | - |
| `backend/app/sql/queries/access_control/select_user_agreement_acceptance_by_user.sql` | PASS | 14 | 80 | - | - |
| `backend/app/sql/queries/analytics/select_active_export_jobs.sql` | PASS | 14 | 80 | - | - |
| `backend/app/sql/queries/analytics/select_export_artifact_by_job.sql` | PASS | 12 | 80 | - | - |
| `backend/app/sql/queries/analytics/select_export_job_by_id.sql` | PASS | 13 | 80 | - | - |
| `backend/app/sql/queries/approval_runtime/select_active_approval_policies.sql` | PASS | 21 | 80 | - | - |
| `backend/app/sql/queries/approval_runtime/select_approval_assignment_by_id.sql` | PASS | 35 | 80 | - | - |
| `backend/app/sql/queries/approval_runtime/select_approval_policy_by_id.sql` | PASS | 20 | 80 | - | - |
| `backend/app/sql/queries/approval_runtime/select_assignment_approval_actions.sql` | PASS | 18 | 80 | - | - |
| `backend/app/sql/queries/approval_runtime/select_delivery_attempts_by_event.sql` | PASS | 16 | 80 | - | - |
| `backend/app/sql/queries/approval_runtime/select_open_approval_assignments.sql` | PASS | 37 | 80 | - | - |
| `backend/app/sql/queries/approval_runtime/select_review_link_by_id.sql` | PASS | 15 | 80 | - | - |
| `backend/app/sql/queries/approval_runtime/select_review_link_by_token_hash.sql` | PASS | 15 | 80 | - | - |
| `backend/app/sql/queries/approval_runtime/select_submission_approval_actions.sql` | PASS | 18 | 80 | - | - |
| `backend/app/sql/queries/approval_runtime/select_submission_approval_assignments.sql` | PASS | 37 | 80 | - | - |
| `backend/app/sql/queries/approval_runtime/select_submission_approval_groups.sql` | PASS | 27 | 80 | - | - |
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
| `backend/app/sql/queries/submissions/select_active_submission_instances_by_report.sql` | PASS | 32 | 80 | - | - |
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
| `backend/app/sql/table_config_entries.py` | PASS | 38 | 200 | - | - |
| `backend/app/sql/table_names.py` | PASS | 71 | 200 | - | - |
| `backend/tests/test_analytics_helpers.py` | PASS | 132 | 250 | - | - |
| `backend/tests/test_approval_runtime_backfill_helpers.py` | PASS | 62 | 250 | - | - |
| `backend/tests/test_approval_runtime_mutations.py` | PASS | 40 | 250 | - | - |
| `backend/tests/test_approval_runtime_resolution.py` | PASS | 39 | 250 | - | - |
| `backend/tests/test_authorization_performance.py` | PASS | 150 | 250 | - | - |
| `backend/tests/test_databricks_runtime_config.py` | PASS | 67 | 250 | - | - |
| `backend/tests/test_databricks_sql_gateway.py` | PASS | 113 | 250 | - | - |
| `backend/tests/test_repo_file_audit_architecture.py` | PASS | 29 | 250 | - | - |
| `backend/tests/test_repo_file_audit_support.py` | PASS | 9 | 250 | - | - |
| `backend/tests/test_runtime_bootstrap.py` | PASS | 86 | 250 | - | - |
| `backend/tests/test_security_remediation.py` | PASS | 239 | 250 | - | - |
| `bundle_config_schema.json` | EXEMPT | 0 | - | - | Machine-managed artifact |
| `databricks.yml` | EXEMPT | 0 | - | - | Managed format |
| `docs/reviews/approval-runtime-technical-design-2026-03-20.md` | PASS | 489 | - | - | - |
| `docs/reviews/end-to-end-reporting-gap-matrix-2026-03-20.md` | PASS | 125 | - | - | - |
| `docs/reviews/internal-workflow-automation-implementation-backlog-2026-03-20.md` | PASS | 431 | - | - | - |
| `docs/reviews/repo-file-audit-2026-03-19.md` | PASS | 265 | - | - | - |
| `docs/reviews/repo-file-audit-2026-03-20.md` | PASS | 265 | - | - | - |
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
| `scripts/approval_runtime_backfill.py` | PASS | 55 | 150 | - | - |
| `scripts/bootstrap_runtime.py` | PASS | 24 | 150 | - | - |
| `scripts/e2e/start-stack.mjs` | PASS | 150 | 150 | - | - |
| `scripts/generate_schema_sql.py` | PASS | 52 | 150 | - | - |
| `scripts/repo_file_audit.py` | PASS | 127 | 150 | - | - |
| `scripts/repo_file_audit_architecture.py` | PASS | 35 | 150 | - | - |
| `scripts/repo_file_audit_support.py` | PASS | 126 | 150 | - | - |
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
| `src/app/components/genie/GenieDrawerHeader.tsx` | PASS | 32 | 200 | - | - |
| `src/app/components/genie/geniePresentation.tsx` | PASS | 67 | 200 | - | - |
| `src/app/components/layout/HelpGuideDialog.tsx` | PASS | 167 | 200 | - | - |
| `src/app/components/layout/SidebarAccountMenu.tsx` | PASS | 141 | 200 | - | - |
| `src/app/components/layout/UserAgreementDialog.tsx` | PASS | 126 | 200 | - | - |
| `src/app/components/layout/WorkspaceSidebar.tsx` | PASS | 92 | 200 | - | - |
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
| `src/app/components/ui/chart/context.tsx` | PASS | 51 | 200 | - | - |
| `src/app/components/ui/chart/helpers.ts` | PASS | 26 | 200 | - | - |
| `src/app/components/ui/chart/legend.tsx` | PASS | 32 | 200 | - | - |
| `src/app/components/ui/chart/tooltip.tsx` | PASS | 73 | 200 | - | - |
| `src/app/components/ui/chart/types.ts` | PASS | 11 | 200 | - | - |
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
| `src/app/components/ui/sidebar-context.tsx` | PASS | 86 | 200 | - | - |
| `src/app/components/ui/sidebar-menu.tsx` | PASS | 171 | 200 | - | - |
| `src/app/components/ui/sidebar-sections.tsx` | PASS | 88 | 200 | - | - |
| `src/app/components/ui/sidebar-shell.tsx` | PASS | 110 | 200 | - | - |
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
| `src/app/features/admin-config/AdminConfigAccessRequestsPanel.tsx` | PASS | 60 | 200 | - | - |
| `src/app/features/admin-config/AdminConfigAccessTab.tsx` | PASS | 143 | 200 | - | - |
| `src/app/features/admin-config/AdminConfigDropdownsTab.tsx` | PASS | 95 | 200 | - | - |
| `src/app/features/admin-config/AdminConfigHolidaysTab.tsx` | PASS | 62 | 200 | - | - |
| `src/app/features/admin-config/AdminConfigNotificationsTab.tsx` | PASS | 93 | 200 | - | - |
| `src/app/features/admin-config/AdminConfigOperationsTab.tsx` | PASS | 52 | 200 | - | - |
| `src/app/features/admin-config/AdminConfigRolesTab.tsx` | PASS | 80 | 200 | - | - |
| `src/app/features/admin-config/AdminConfigSlaTab.tsx` | PASS | 70 | 200 | - | - |
| `src/app/features/admin-config/AdminConfigTabs.tsx` | PASS | 15 | 200 | - | - |
| `src/app/features/admin-config/AdminConfigUserAgreementsPanel.tsx` | PASS | 53 | 200 | - | - |
| `src/app/features/admin-config/adminConfigAccessState.ts` | PASS | 103 | 200 | - | - |
| `src/app/features/admin-config/adminConfigModels.ts` | PASS | 151 | 200 | - | - |
| `src/app/features/admin-config/useAdminConfigPage.ts` | PASS | 187 | 200 | - | - |
| `src/app/features/email-designer/EmailTemplateBlockContentEditor.tsx` | PASS | 137 | 200 | - | - |
| `src/app/features/email-designer/EmailTemplateBlockSettings.tsx` | PASS | 47 | 200 | - | - |
| `src/app/features/email-designer/EmailTemplateBlockStyleEditor.tsx` | PASS | 130 | 200 | - | - |
| `src/app/features/email-designer/EmailTemplateBlockToolbar.tsx` | PASS | 16 | 200 | - | - |
| `src/app/features/email-designer/EmailTemplateDesignerCanvas.tsx` | PASS | 93 | 200 | - | - |
| `src/app/features/email-designer/EmailTemplateDesignerFeature.tsx` | PASS | 61 | 200 | - | - |
| `src/app/features/email-designer/EmailTemplateDesignerSettingsPanel.tsx` | PASS | 52 | 200 | - | - |
| `src/app/features/email-designer/EmailTemplateDesignerToolbar.tsx` | PASS | 59 | 200 | - | - |
| `src/app/features/email-designer/EmailTemplatePreviewModal.tsx` | PASS | 27 | 200 | - | - |
| `src/app/features/email-designer/emailDesignerConstants.ts` | PASS | 128 | 200 | - | - |
| `src/app/features/email-designer/emailDesignerParameters.ts` | PASS | 15 | 200 | - | - |
| `src/app/features/email-designer/emailDesignerState.ts` | PASS | 28 | 200 | - | - |
| `src/app/features/email-designer/emailDesignerTypes.ts` | PASS | 39 | 200 | - | - |
| `src/app/features/email-designer/useEmailTemplateDesigner.ts` | PASS | 146 | 200 | - | - |
| `src/app/features/report-catalog/ReportCatalogBasicInfoTab.tsx` | PASS | 74 | 200 | - | - |
| `src/app/features/report-catalog/ReportCatalogDetailModal.tsx` | PASS | 73 | 200 | - | - |
| `src/app/features/report-catalog/ReportCatalogDiscussionPanel.tsx` | PASS | 42 | 200 | - | - |
| `src/app/features/report-catalog/ReportCatalogFormHeader.tsx` | PASS | 61 | 200 | - | - |
| `src/app/features/report-catalog/ReportCatalogSubmissionModal.tsx` | PASS | 69 | 200 | - | - |
| `src/app/features/report-catalog/ReportCatalogTable.tsx` | PASS | 75 | 200 | - | - |
| `src/app/features/report-catalog/ReportCatalogWorkflowApprovalFields.tsx` | PASS | 153 | 200 | - | - |
| `src/app/features/report-catalog/reportCatalogFormDerived.ts` | PASS | 64 | 200 | - | - |
| `src/app/features/report-catalog/reportCatalogFormLayoutHandlers.ts` | PASS | 88 | 200 | - | - |
| `src/app/features/report-catalog/reportCatalogFormModels.ts` | PASS | 114 | 200 | - | - |
| `src/app/features/report-catalog/reportCatalogFormStateDefaults.ts` | PASS | 34 | 200 | - | - |
| `src/app/features/report-catalog/reportCatalogFormSupportActions.ts` | PASS | 69 | 200 | - | - |
| `src/app/features/report-catalog/reportCatalogFormSupportHandlers.ts` | PASS | 115 | 200 | - | - |
| `src/app/features/report-catalog/reportCatalogFormTabs.ts` | PASS | 33 | 200 | - | - |
| `src/app/features/report-catalog/reportCatalogFormWorkflowHandlers.ts` | PASS | 48 | 200 | - | - |
| `src/app/features/report-catalog/reportCatalogPageUtils.ts` | PASS | 43 | 200 | - | - |
| `src/app/features/report-catalog/useReportCatalogFormPage.ts` | PASS | 108 | 200 | - | - |
| `src/app/features/report-catalog/useReportCatalogFormState.ts` | PASS | 190 | 200 | - | - |
| `src/app/features/reports/ReportPanelShell.tsx` | PASS | 17 | 200 | - | - |
| `src/app/features/reports/ReportsContent.tsx` | PASS | 59 | 200 | - | - |
| `src/app/features/reports/ReportsFiltersPanel.tsx` | PASS | 59 | 200 | - | - |
| `src/app/features/reports/ReportsOverviewPanels.tsx` | PASS | 111 | 200 | - | - |
| `src/app/features/reports/ReportsRiskPanels.tsx` | PASS | 64 | 200 | - | - |
| `src/app/features/reports/ReportsSidebar.tsx` | PASS | 55 | 200 | - | - |
| `src/app/features/reports/reportTypes.ts` | PASS | 61 | 200 | - | - |
| `src/app/features/reports/reportUtils.ts` | PASS | 36 | 200 | - | - |
| `src/app/features/reports/useReportsAnalytics.ts` | PASS | 40 | 200 | - | - |
| `src/app/features/submission-detail/SubmissionActivityTab.tsx` | PASS | 22 | 200 | - | - |
| `src/app/features/submission-detail/SubmissionApprovalModal.tsx` | PASS | 71 | 200 | - | - |
| `src/app/features/submission-detail/SubmissionArtifactModal.tsx` | PASS | 52 | 200 | - | - |
| `src/app/features/submission-detail/SubmissionCommentsPanel.tsx` | PASS | 38 | 200 | - | - |
| `src/app/features/submission-detail/SubmissionDetailHeader.tsx` | PASS | 75 | 200 | - | - |
| `src/app/features/submission-detail/SubmissionFilingTab.tsx` | PASS | 145 | 200 | - | - |
| `src/app/features/submission-detail/SubmissionOverviewTab.tsx` | PASS | 90 | 200 | - | - |
| `src/app/features/submission-detail/SubmissionTaskModal.tsx` | PASS | 55 | 200 | - | - |
| `src/app/features/submission-detail/SubmissionWorkItemsTab.tsx` | PASS | 112 | 200 | - | - |
| `src/app/features/submission-detail/submissionDetailDerived.ts` | PASS | 60 | 200 | - | - |
| `src/app/features/submission-detail/submissionDetailUi.tsx` | PASS | 152 | 200 | - | - |
| `src/app/features/submission-detail/useSubmissionDetailData.ts` | PASS | 43 | 200 | - | - |
| `src/app/features/submission-queue/SubmissionQueueTable.tsx` | PASS | 64 | 200 | - | - |
| `src/app/features/submission-queue/submissionQueueExport.ts` | PASS | 44 | 200 | - | - |
| `src/app/lib/accessPolicy.tsx` | PASS | 72 | 150 | - | - |
| `src/app/lib/analytics-models/reportsMappers.ts` | PASS | 101 | 150 | - | - |
| `src/app/lib/analytics-models/summaryMappers.ts` | PASS | 43 | 150 | - | - |
| `src/app/lib/analytics-models/types.ts` | PASS | 83 | 150 | - | - |
| `src/app/lib/analyticsModels.ts` | PASS | 3 | 150 | - | - |
| `src/app/lib/api.ts` | PASS | 45 | 150 | - | - |
| `src/app/lib/approvalRuntimeDisplay.ts` | PASS | 84 | 150 | - | - |
| `src/app/lib/approvalTargets.ts` | PASS | 53 | 150 | - | - |
| `src/app/lib/domain.ts` | PASS | 44 | 150 | - | - |
| `src/app/lib/download.ts` | PASS | 49 | 150 | - | - |
| `src/app/lib/email-template-rendering/html.ts` | PASS | 101 | 150 | - | - |
| `src/app/lib/email-template-rendering/preview.tsx` | PASS | 97 | 150 | - | - |
| `src/app/lib/email-template-rendering/sanitization.ts` | PASS | 65 | 150 | - | - |
| `src/app/lib/email-template-rendering/types.ts` | PASS | 13 | 150 | - | - |
| `src/app/lib/emailTemplateRendering.tsx` | PASS | 3 | 150 | - | - |
| `src/app/lib/genieApi.ts` | PASS | 63 | 150 | - | - |
| `src/app/lib/rrlms-api/accessApi.ts` | PASS | 23 | 150 | - | - |
| `src/app/lib/rrlms-api/adminApi.ts` | PASS | 78 | 150 | - | - |
| `src/app/lib/rrlms-api/analyticsApi.ts` | PASS | 23 | 150 | - | - |
| `src/app/lib/rrlms-api/catalogApi.ts` | PASS | 34 | 150 | - | - |
| `src/app/lib/rrlms-api/emailTemplatesApi.ts` | PASS | 23 | 150 | - | - |
| `src/app/lib/rrlms-api/shared.ts` | PASS | 12 | 150 | - | - |
| `src/app/lib/rrlms-api/submissionsApi.ts` | PASS | 108 | 150 | - | - |
| `src/app/lib/rrlms-models/accessMappers.ts` | PASS | 67 | 150 | - | - |
| `src/app/lib/rrlms-models/accessTypes.ts` | PASS | 40 | 150 | - | - |
| `src/app/lib/rrlms-models/adminTypes.ts` | PASS | 112 | 150 | - | - |
| `src/app/lib/rrlms-models/catalogLayoutMappers.ts` | PASS | 116 | 150 | - | - |
| `src/app/lib/rrlms-models/catalogRecordMappers.ts` | PASS | 113 | 150 | - | - |
| `src/app/lib/rrlms-models/dashboardMappers.ts` | PASS | 59 | 150 | - | - |
| `src/app/lib/rrlms-models/dashboardTypes.ts` | PASS | 35 | 150 | - | - |
| `src/app/lib/rrlms-models/display.ts` | PASS | 20 | 150 | - | - |
| `src/app/lib/rrlms-models/sharedTypes.ts` | PASS | 3 | 150 | - | - |
| `src/app/lib/rrlms-models/valueCoercion.ts` | PASS | 46 | 150 | - | - |
| `src/app/lib/rrlmsApi.ts` | PASS | 7 | 150 | - | - |
| `src/app/lib/rrlmsModels.ts` | PASS | 13 | 150 | - | - |
| `src/app/lib/submissionSla.ts` | PASS | 43 | 150 | - | - |
| `src/app/pages/AdminConfig.tsx` | PASS | 100 | 250 | - | - |
| `src/app/pages/Analytics.tsx` | PASS | 114 | 250 | - | - |
| `src/app/pages/ApprovalHistory.tsx` | PASS | 153 | 250 | - | - |
| `src/app/pages/ApprovalInbox.tsx` | PASS | 19 | 250 | - | - |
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
| `src/styles/theme-base.css` | PASS | 45 | 150 | - | - |
| `src/styles/theme-tokens.css` | PASS | 76 | 150 | - | - |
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
| `tests/e2e/support/actors.ts` | PASS | 47 | 250 | - | - |
| `tests/e2e/support/app.ts` | PASS | 55 | 250 | - | - |
| `tsconfig.json` | EXEMPT | 0 | - | - | Managed format |
| `vite.config.ts` | PASS | 18 | 150 | - | - |
