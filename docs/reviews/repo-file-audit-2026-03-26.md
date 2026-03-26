# Repository File Audit

Breadcrumbs: docs > reviews > repository file audit

## Purpose

Record the current repo-wide file hygiene status against the enforced governance rules.

Generated at: `2026-03-26 14:14:27Z`

## Summary

- Total tracked files reviewed: `966`
- Passed: `862`
- Failed: `0`
- Exempt: `104`

## Full Inventory

| Path | Status | Code LOC | Limit | Issues | Notes |
|------|--------|----------|-------|--------|-------|
| `.databricks/bundle/dev/vscode.bundlevars.json` | EXEMPT | 0 | - | - | Generated or local artifact |
| `.databricks/bundle/dev/vscode.overrides.json` | EXEMPT | 0 | - | - | Generated or local artifact |
| `.github/PULL_REQUEST_TEMPLATE/skill_pr_template.md` | EXEMPT | 0 | - | - | GitHub metadata |
| `.github/agents/demo-data-and-scenario-engineer.agent.md` | EXEMPT | 0 | - | - | GitHub metadata |
| `.github/agents/help-program-architect.agent.md` | EXEMPT | 0 | - | - | GitHub metadata |
| `.github/agents/live-walkthrough-engineer.agent.md` | EXEMPT | 0 | - | - | GitHub metadata |
| `.github/agents/new-user-learning-designer.agent.md` | EXEMPT | 0 | - | - | GitHub metadata |
| `.github/agents/regulatory-reporting-specialist.agent.md` | EXEMPT | 0 | - | - | GitHub metadata |
| `.github/agents/verification-and-accessibility-lead.agent.md` | EXEMPT | 0 | - | - | GitHub metadata |
| `.github/agents/voice-and-media-engineer.agent.md` | EXEMPT | 0 | - | - | GitHub metadata |
| `.github/workflows/playwright-e2e.yml` | EXEMPT | 0 | - | - | Managed format |
| `.github/workflows/repo-health.yml` | EXEMPT | 0 | - | - | Managed format |
| `.gitignore` | EXEMPT | 0 | - | - | Unhandled format |
| `.vscode/extensions.json` | EXEMPT | 0 | - | - | Generated or local artifact |
| `.vscode/settings.json` | EXEMPT | 0 | - | - | Generated or local artifact |
| `.vscode/tasks.json` | EXEMPT | 0 | - | - | Generated or local artifact |
| `AGENTS.md` | PASS | 182 | - | - | - |
| `AZURE_DATABRICKS_ENVIRONMENT.md` | PASS | 459 | - | - | - |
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
| `README.md` | PASS | 308 | - | - | - |
| `WORKFLOW_PROGRESSION.md` | PASS | 106 | - | - | - |
| `app.yaml` | EXEMPT | 0 | - | - | Managed format |
| `backend/__init__.py` | PASS | 0 | 200 | - | - |
| `backend/app/__init__.py` | PASS | 0 | 200 | - | - |
| `backend/app/api/__init__.py` | PASS | 0 | 250 | - | - |
| `backend/app/api/access_routes.py` | PASS | 31 | 250 | - | - |
| `backend/app/api/analytics_routes.py` | PASS | 59 | 250 | - | - |
| `backend/app/api/catalog_routes.py` | PASS | 83 | 250 | - | - |
| `backend/app/api/config_routes.py` | PASS | 161 | 250 | - | - |
| `backend/app/api/email_routes.py` | PASS | 44 | 250 | - | - |
| `backend/app/api/genie_routes.py` | PASS | 45 | 250 | - | - |
| `backend/app/api/instrumented_route.py` | PASS | 68 | 250 | - | - |
| `backend/app/api/request_routes.py` | PASS | 133 | 250 | - | - |
| `backend/app/api/response_helpers.py` | PASS | 15 | 250 | - | - |
| `backend/app/api/review_routes.py` | PASS | 104 | 250 | - | - |
| `backend/app/api/route_context.py` | PASS | 21 | 250 | - | - |
| `backend/app/api/router.py` | PASS | 32 | 250 | - | - |
| `backend/app/api/runtime_routes.py` | PASS | 13 | 250 | - | - |
| `backend/app/api/submission_mutation_routes.py` | PASS | 186 | 250 | - | - |
| `backend/app/api/submission_routes.py` | PASS | 150 | 250 | - | - |
| `backend/app/config.py` | PASS | 9 | 200 | - | - |
| `backend/app/config_models.py` | PASS | 56 | 200 | - | - |
| `backend/app/config_runtime.py` | PASS | 142 | 200 | - | - |
| `backend/app/domain/__init__.py` | PASS | 0 | 200 | - | - |
| `backend/app/domain/access_constants.py` | PASS | 28 | 200 | - | - |
| `backend/app/domain/approval_runtime_constants.py` | PASS | 106 | 200 | - | - |
| `backend/app/domain/constants.py` | PASS | 8 | 200 | - | - |
| `backend/app/domain/notification_constants.py` | PASS | 54 | 200 | - | - |
| `backend/app/domain/reporting_constants.py` | PASS | 64 | 200 | - | - |
| `backend/app/domain/request_constants.py` | PASS | 64 | 200 | - | - |
| `backend/app/domain/role_constants.py` | PASS | 24 | 200 | - | - |
| `backend/app/domain/submission_action_constants.py` | PASS | 20 | 200 | - | - |
| `backend/app/domain/submission_governance_constants.py` | PASS | 36 | 200 | - | - |
| `backend/app/lib/__init__.py` | PASS | 0 | 200 | - | - |
| `backend/app/lib/auth.py` | PASS | 30 | 200 | - | - |
| `backend/app/lib/auth_identity.py` | PASS | 99 | 200 | - | - |
| `backend/app/lib/auth_models.py` | PASS | 98 | 200 | - | - |
| `backend/app/lib/auth_scope_parsing.py` | PASS | 69 | 200 | - | - |
| `backend/app/lib/auth_service_locator.py` | PASS | 19 | 200 | - | - |
| `backend/app/lib/batched_audit_writer.py` | PASS | 45 | 200 | - | - |
| `backend/app/lib/config_cache.py` | PASS | 33 | 200 | - | - |
| `backend/app/lib/databricks_runtime.py` | PASS | 51 | 200 | - | - |
| `backend/app/lib/databricks_sql_connection.py` | PASS | 37 | 200 | - | - |
| `backend/app/lib/databricks_sql_gateway.py` | PASS | 125 | 200 | - | - |
| `backend/app/lib/databricks_sql_gateway_idle.py` | PASS | 38 | 200 | - | - |
| `backend/app/lib/databricks_sql_gateway_metrics.py` | PASS | 79 | 200 | - | - |
| `backend/app/lib/databricks_sql_gateway_runtime.py` | PASS | 52 | 200 | - | - |
| `backend/app/lib/identity_directory.py` | PASS | 126 | 200 | - | - |
| `backend/app/lib/identity_directory_models.py` | PASS | 60 | 200 | - | - |
| `backend/app/lib/performance_logging.py` | PASS | 73 | 200 | - | - |
| `backend/app/lib/runtime_metrics.py` | PASS | 106 | 200 | - | - |
| `backend/app/lib/tabular_export_pdf.py` | PASS | 63 | 200 | - | - |
| `backend/app/lib/tabular_export_xlsx.py` | PASS | 88 | 200 | - | - |
| `backend/app/lib/tabular_exports.py` | PASS | 54 | 200 | - | - |
| `backend/app/lib/url_validation.py` | PASS | 83 | 200 | - | - |
| `backend/app/main.py` | PASS | 92 | 200 | - | - |
| `backend/app/ops/__init__.py` | PASS | 0 | 350 | - | - |
| `backend/app/ops/access_review_demo_seed.py` | PASS | 209 | 350 | - | - |
| `backend/app/ops/runtime_bootstrap.py` | PASS | 8 | 350 | - | - |
| `backend/app/ops/runtime_perf_seed.py` | PASS | 315 | 350 | - | - |
| `backend/app/ops/runtime_seed.py` | PASS | 126 | 350 | - | - |
| `backend/app/ops/runtime_ui_volume_seed.py` | PASS | 170 | 350 | - | - |
| `backend/app/ops/showcase_demo_seed.py` | PASS | 298 | 350 | - | - |
| `backend/app/repositories/__init__.py` | PASS | 2 | 250 | - | - |
| `backend/app/repositories/access_control.py` | PASS | 179 | 250 | - | - |
| `backend/app/repositories/admin.py` | PASS | 132 | 250 | - | - |
| `backend/app/repositories/admin_audit_analytics.py` | PASS | 168 | 250 | - | - |
| `backend/app/repositories/admin_config_mappers.py` | PASS | 69 | 250 | - | - |
| `backend/app/repositories/admin_config_queries.py` | PASS | 178 | 250 | - | - |
| `backend/app/repositories/admin_dashboard.py` | PASS | 48 | 250 | - | - |
| `backend/app/repositories/admin_email_templates.py` | PASS | 74 | 250 | - | - |
| `backend/app/repositories/admin_exports.py` | PASS | 82 | 250 | - | - |
| `backend/app/repositories/admin_mutations.py` | PASS | 148 | 250 | - | - |
| `backend/app/repositories/approval_runtime.py` | PASS | 127 | 250 | - | - |
| `backend/app/repositories/approval_runtime_mutations.py` | PASS | 195 | 250 | - | - |
| `backend/app/repositories/approval_runtime_queries.py` | PASS | 176 | 250 | - | - |
| `backend/app/repositories/approval_runtime_row_mappers.py` | PASS | 45 | 250 | - | - |
| `backend/app/repositories/base.py` | PASS | 179 | 250 | - | - |
| `backend/app/repositories/base_bootstrap.py` | PASS | 97 | 250 | - | - |
| `backend/app/repositories/base_client.py` | PASS | 164 | 250 | - | - |
| `backend/app/repositories/base_client_sql_operations.py` | PASS | 118 | 250 | - | - |
| `backend/app/repositories/base_records.py` | PASS | 140 | 250 | - | - |
| `backend/app/repositories/base_runtime.py` | PASS | 28 | 250 | - | - |
| `backend/app/repositories/report_collection_sync.py` | PASS | 53 | 250 | - | - |
| `backend/app/repositories/report_mutations.py` | PASS | 183 | 250 | - | - |
| `backend/app/repositories/reports.py` | PASS | 199 | 250 | - | - |
| `backend/app/repositories/request_mutations.py` | PASS | 219 | 250 | - | - |
| `backend/app/repositories/request_queries.py` | PASS | 77 | 250 | - | - |
| `backend/app/repositories/requests.py` | PASS | 82 | 250 | - | - |
| `backend/app/repositories/rrlms_repository.py` | PASS | 18 | 250 | - | - |
| `backend/app/repositories/submission_activity.py` | PASS | 25 | 250 | - | - |
| `backend/app/repositories/submission_approval_backfill.py` | PASS | 91 | 250 | - | - |
| `backend/app/repositories/submission_governance_mutations.py` | PASS | 226 | 250 | - | - |
| `backend/app/repositories/submission_governance_queries.py` | PASS | 151 | 250 | - | - |
| `backend/app/repositories/submission_mutations.py` | PASS | 188 | 250 | - | - |
| `backend/app/repositories/submission_queries.py` | PASS | 157 | 250 | - | - |
| `backend/app/repositories/submission_repository_backfill.py` | PASS | 37 | 250 | - | - |
| `backend/app/repositories/submission_repository_governance.py` | PASS | 123 | 250 | - | - |
| `backend/app/repositories/submission_repository_workflow.py` | PASS | 147 | 250 | - | - |
| `backend/app/repositories/submissions.py` | PASS | 9 | 250 | - | - |
| `backend/app/schemas/__init__.py` | PASS | 0 | 200 | - | - |
| `backend/app/schemas/admin_requests.py` | PASS | 106 | 200 | - | - |
| `backend/app/schemas/catalog_requests.py` | PASS | 38 | 200 | - | - |
| `backend/app/schemas/request_base.py` | PASS | 4 | 200 | - | - |
| `backend/app/schemas/request_workflow_requests.py` | PASS | 76 | 200 | - | - |
| `backend/app/schemas/requests.py` | PASS | 5 | 200 | - | - |
| `backend/app/schemas/responses.py` | PASS | 48 | 200 | - | - |
| `backend/app/schemas/submission_requests.py` | PASS | 113 | 200 | - | - |
| `backend/app/services/__init__.py` | PASS | 0 | 250 | - | - |
| `backend/app/services/access_control_agreements.py` | PASS | 50 | 250 | - | - |
| `backend/app/services/access_control_mappers.py` | PASS | 54 | 250 | - | - |
| `backend/app/services/access_control_service.py` | PASS | 170 | 250 | - | - |
| `backend/app/services/admin_service.py` | PASS | 196 | 250 | - | - |
| `backend/app/services/analytics_export_rows.py` | PASS | 47 | 250 | - | - |
| `backend/app/services/analytics_models.py` | PASS | 35 | 250 | - | - |
| `backend/app/services/analytics_report_payloads.py` | PASS | 193 | 250 | - | - |
| `backend/app/services/analytics_service.py` | PASS | 170 | 250 | - | - |
| `backend/app/services/analytics_submission_filters.py` | PASS | 137 | 250 | - | - |
| `backend/app/services/approval_automation_service.py` | PASS | 136 | 250 | - | - |
| `backend/app/services/approval_runtime_action_policy.py` | PASS | 59 | 250 | - | - |
| `backend/app/services/approval_runtime_assignment_routing.py` | PASS | 237 | 250 | - | - |
| `backend/app/services/approval_runtime_backfill.py` | PASS | 4 | 250 | - | - |
| `backend/app/services/approval_runtime_backfill_helpers.py` | PASS | 122 | 250 | - | - |
| `backend/app/services/approval_runtime_backfill_reports.py` | PASS | 46 | 250 | - | - |
| `backend/app/services/approval_runtime_backfill_submissions.py` | PASS | 182 | 250 | - | - |
| `backend/app/services/approval_runtime_command_actions.py` | PASS | 156 | 250 | - | - |
| `backend/app/services/approval_runtime_command_context.py` | PASS | 41 | 250 | - | - |
| `backend/app/services/approval_runtime_command_instantiation.py` | PASS | 109 | 250 | - | - |
| `backend/app/services/approval_runtime_commands.py` | PASS | 163 | 250 | - | - |
| `backend/app/services/approval_runtime_models.py` | PASS | 168 | 250 | - | - |
| `backend/app/services/approval_runtime_projection.py` | PASS | 107 | 250 | - | - |
| `backend/app/services/approval_runtime_reads.py` | PASS | 71 | 250 | - | - |
| `backend/app/services/approval_runtime_resolution.py` | PASS | 95 | 250 | - | - |
| `backend/app/services/approval_runtime_service.py` | PASS | 48 | 250 | - | - |
| `backend/app/services/approval_runtime_submission_notifications.py` | PASS | 110 | 250 | - | - |
| `backend/app/services/approval_runtime_submission_resolution.py` | PASS | 107 | 250 | - | - |
| `backend/app/services/approval_runtime_submission_sync.py` | PASS | 40 | 250 | - | - |
| `backend/app/services/authorization_access.py` | PASS | 137 | 250 | - | - |
| `backend/app/services/authorization_cache.py` | PASS | 45 | 250 | - | - |
| `backend/app/services/authorization_config.py` | PASS | 20 | 250 | - | - |
| `backend/app/services/authorization_guards.py` | PASS | 73 | 250 | - | - |
| `backend/app/services/authorization_resolution.py` | PASS | 104 | 250 | - | - |
| `backend/app/services/authorization_role_data.py` | PASS | 85 | 250 | - | - |
| `backend/app/services/authorization_service.py` | PASS | 178 | 250 | - | - |
| `backend/app/services/catalog_service.py` | PASS | 37 | 250 | - | - |
| `backend/app/services/dev_seed.py` | PASS | 15 | 250 | - | - |
| `backend/app/services/dev_seed_access_payloads.py` | PASS | 67 | 1500 | - | - |
| `backend/app/services/dev_seed_reporting_payloads.py` | PASS | 38 | 1500 | - | - |
| `backend/app/services/dev_seed_submission_payloads.py` | PASS | 52 | 1500 | - | - |
| `backend/app/services/dev_seed_support.py` | PASS | 87 | 1500 | - | - |
| `backend/app/services/dev_seed_ui_volume_payloads.py` | PASS | 1069 | 1500 | - | - |
| `backend/app/services/genie_payloads.py` | PASS | 97 | 250 | - | - |
| `backend/app/services/genie_query_preview.py` | PASS | 70 | 250 | - | - |
| `backend/app/services/genie_service.py` | PASS | 165 | 250 | - | - |
| `backend/app/services/notification_delivery.py` | PASS | 64 | 250 | - | - |
| `backend/app/services/notification_service.py` | PASS | 186 | 250 | - | - |
| `backend/app/services/request_service.py` | PASS | 245 | 250 | - | - |
| `backend/app/services/review_link_service.py` | PASS | 79 | 250 | - | - |
| `backend/app/services/rrlms_service.py` | PASS | 92 | 250 | - | - |
| `backend/app/services/rrlms_service_admin.py` | PASS | 78 | 250 | - | - |
| `backend/app/services/rrlms_service_requests_reports.py` | PASS | 58 | 250 | - | - |
| `backend/app/services/rrlms_service_submissions.py` | PASS | 120 | 250 | - | - |
| `backend/app/services/runtime_readiness_service.py` | PASS | 115 | 250 | - | - |
| `backend/app/services/submission_detail_permissions.py` | PASS | 35 | 250 | - | - |
| `backend/app/services/submission_enrichment.py` | PASS | 25 | 250 | - | - |
| `backend/app/services/submission_enrichment_alerts.py` | PASS | 81 | 250 | - | - |
| `backend/app/services/submission_enrichment_runtime.py` | PASS | 187 | 250 | - | - |
| `backend/app/services/submission_enrichment_status.py` | PASS | 120 | 250 | - | - |
| `backend/app/services/submission_governance_backfill.py` | PASS | 90 | 250 | - | - |
| `backend/app/services/submission_record_builders.py` | PASS | 154 | 250 | - | - |
| `backend/app/services/submission_service.py` | PASS | 136 | 250 | - | - |
| `backend/app/services/submission_service_governance.py` | PASS | 183 | 250 | - | - |
| `backend/app/services/submission_service_lifecycle.py` | PASS | 85 | 250 | - | - |
| `backend/app/services/submission_service_package_access.py` | PASS | 76 | 250 | - | - |
| `backend/app/services/submission_service_package_builders.py` | PASS | 115 | 250 | - | - |
| `backend/app/services/submission_service_package_context.py` | PASS | 44 | 250 | - | - |
| `backend/app/services/submission_service_packages.py` | PASS | 25 | 250 | - | - |
| `backend/app/services/submission_service_reads.py` | PASS | 180 | 250 | - | - |
| `backend/app/services/submission_service_sla.py` | PASS | 93 | 250 | - | - |
| `backend/app/services/submission_service_start.py` | PASS | 197 | 250 | - | - |
| `backend/app/services/submission_timeline.py` | PASS | 196 | 250 | - | - |
| `backend/app/services/submission_workflow.py` | PASS | 113 | 250 | - | - |
| `backend/app/services/support.py` | PASS | 24 | 250 | - | - |
| `backend/app/sql/README.md` | PASS | 37 | - | - | - |
| `backend/app/sql/__init__.py` | PASS | 0 | 250 | - | - |
| `backend/app/sql/bootstrap.py` | PASS | 32 | 250 | - | - |
| `backend/app/sql/bootstrap_access.py` | PASS | 159 | 250 | - | - |
| `backend/app/sql/bootstrap_exports.py` | PASS | 40 | 250 | - | - |
| `backend/app/sql/bootstrap_reporting.py` | PASS | 89 | 250 | - | - |
| `backend/app/sql/bootstrap_requests.py` | PASS | 76 | 250 | - | - |
| `backend/app/sql/bootstrap_submission_approvals.py` | PASS | 142 | 250 | - | - |
| `backend/app/sql/bootstrap_submission_core.py` | PASS | 92 | 250 | - | - |
| `backend/app/sql/bootstrap_submission_governance.py` | PASS | 69 | 250 | - | - |
| `backend/app/sql/bootstrap_submissions.py` | PASS | 12 | 250 | - | - |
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
| `backend/app/sql/queries/approval_runtime/select_active_submission_approval_assignments.sql` | PASS | 36 | 80 | - | - |
| `backend/app/sql/queries/approval_runtime/select_active_submission_approval_groups.sql` | PASS | 26 | 80 | - | - |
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
| `backend/app/sql/queries/requests/select_active_adhoc_requests.sql` | PASS | 31 | 80 | - | - |
| `backend/app/sql/queries/requests/select_active_report_change_requests.sql` | PASS | 30 | 80 | - | - |
| `backend/app/sql/queries/requests/select_adhoc_request_by_id.sql` | PASS | 27 | 80 | - | - |
| `backend/app/sql/queries/requests/select_correspondence_by_parent.sql` | PASS | 21 | 80 | - | - |
| `backend/app/sql/queries/requests/select_report_change_request_by_id.sql` | PASS | 26 | 80 | - | - |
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
| `backend/app/sql/queries/submissions/select_active_submission_attestations.sql` | PASS | 19 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_active_submission_corrective_actions.sql` | PASS | 19 | 80 | - | - |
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
| `backend/app/sql/queries/submissions/select_submission_attestation_by_id_and_submission.sql` | PASS | 18 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_attestations_by_submission.sql` | PASS | 19 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_comments_by_submission.sql` | PASS | 11 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_corrective_action_by_id_and_submission.sql` | PASS | 18 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_corrective_actions_by_submission.sql` | PASS | 19 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_evidence_by_submission.sql` | PASS | 20 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_external_event_by_id_and_submission.sql` | PASS | 12 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_external_events_by_submission.sql` | PASS | 13 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_ids.sql` | PASS | 2 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_instance_by_id.sql` | PASS | 30 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_instance_lookup.sql` | PASS | 12 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_task_by_id_and_submission.sql` | PASS | 15 | 80 | - | - |
| `backend/app/sql/queries/submissions/select_submission_tasks_by_submission.sql` | PASS | 16 | 80 | - | - |
| `backend/app/sql/query_store.py` | PASS | 12 | 250 | - | - |
| `backend/app/sql/report_queries/annual_compliance_review_v1.sql` | PASS | 3 | 80 | - | - |
| `backend/app/sql/report_queries/claims_analysis_report_v1.sql` | PASS | 4 | 80 | - | - |
| `backend/app/sql/report_queries/monthly_enrollment_report_v1.sql` | PASS | 5 | 80 | - | - |
| `backend/app/sql/report_queries/monthly_enrollment_report_v2.sql` | PASS | 6 | 80 | - | - |
| `backend/app/sql/report_queries/provider_network_update_v1.sql` | PASS | 3 | 80 | - | - |
| `backend/app/sql/report_queries/quarterly_financial_summary_v1.sql` | PASS | 4 | 80 | - | - |
| `backend/app/sql/schemas/ADMIN_ACCESS_CONTROL.md` | PASS | 364 | - | - | - |
| `backend/app/sql/table_config.py` | PASS | 34 | 250 | - | - |
| `backend/app/sql/table_config_entries.py` | PASS | 45 | 250 | - | - |
| `backend/app/sql/table_names.py` | PASS | 85 | 250 | - | - |
| `backend/tests/test_access_control_service.py` | PASS | 73 | 300 | - | - |
| `backend/tests/test_access_review_demo_seed.py` | PASS | 56 | 300 | - | - |
| `backend/tests/test_admin_service.py` | PASS | 116 | 300 | - | - |
| `backend/tests/test_analytics_helpers.py` | PASS | 132 | 300 | - | - |
| `backend/tests/test_analytics_service.py` | PASS | 32 | 300 | - | - |
| `backend/tests/test_approval_runtime_backfill_helpers.py` | PASS | 62 | 300 | - | - |
| `backend/tests/test_approval_runtime_commands.py` | PASS | 285 | 300 | - | - |
| `backend/tests/test_approval_runtime_mutations.py` | PASS | 40 | 300 | - | - |
| `backend/tests/test_approval_runtime_resolution.py` | PASS | 39 | 300 | - | - |
| `backend/tests/test_auth_identity.py` | PASS | 107 | 300 | - | - |
| `backend/tests/test_authorization_access.py` | PASS | 118 | 300 | - | - |
| `backend/tests/test_authorization_performance.py` | PASS | 171 | 300 | - | - |
| `backend/tests/test_batched_audit_writer.py` | PASS | 124 | 300 | - | - |
| `backend/tests/test_config_cache.py` | PASS | 104 | 300 | - | - |
| `backend/tests/test_database_client_runtime.py` | PASS | 129 | 300 | - | - |
| `backend/tests/test_databricks_runtime_config.py` | PASS | 80 | 300 | - | - |
| `backend/tests/test_databricks_sql_gateway.py` | PASS | 139 | 300 | - | - |
| `backend/tests/test_dev_seed_ui_volume_payloads.py` | PASS | 106 | 300 | - | - |
| `backend/tests/test_frontend_static_serving.py` | PASS | 71 | 300 | - | - |
| `backend/tests/test_help_demo_audio_scripts.py` | PASS | 59 | 300 | - | - |
| `backend/tests/test_repo_file_audit_architecture.py` | PASS | 29 | 300 | - | - |
| `backend/tests/test_repo_file_audit_support.py` | PASS | 9 | 300 | - | - |
| `backend/tests/test_repository_table_presence.py` | PASS | 77 | 300 | - | - |
| `backend/tests/test_request_service.py` | PASS | 98 | 300 | - | - |
| `backend/tests/test_review_links_authz.py` | PASS | 269 | 300 | - | - |
| `backend/tests/test_runtime_bootstrap.py` | PASS | 117 | 300 | - | - |
| `backend/tests/test_runtime_metrics_api.py` | PASS | 124 | 300 | - | - |
| `backend/tests/test_security_remediation.py` | PASS | 249 | 300 | - | - |
| `backend/tests/test_showcase_demo_seed.py` | PASS | 92 | 300 | - | - |
| `backend/tests/test_submission_enrichment.py` | PASS | 181 | 300 | - | - |
| `backend/tests/test_submission_mutations.py` | PASS | 27 | 300 | - | - |
| `backend/tests/test_submission_service_governance.py` | PASS | 79 | 300 | - | - |
| `backend/tests/test_submission_service_packages.py` | PASS | 64 | 300 | - | - |
| `backend/tests/test_submission_service_reads.py` | PASS | 56 | 300 | - | - |
| `backend/tests/test_submission_service_sla.py` | PASS | 62 | 300 | - | - |
| `backend/tests/test_submission_service_start.py` | PASS | 112 | 300 | - | - |
| `backend/tests/test_submission_timeline_business_hours.py` | PASS | 42 | 300 | - | - |
| `bundle_config_schema.json` | EXEMPT | 0 | - | - | Machine-managed artifact |
| `copilot-skill/REVIEW_REPORT.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/SKILL_TEMPLATE.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/databricks/SKILL.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/databricks/agents/openai.yaml` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/db/SKILL.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/db/agents/openai.yaml` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/documentation-governance/SKILL.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/documentation-governance/agents/openai.yaml` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/documentation-governance/references/doc-map.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/frontend-mastermind/SKILL.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/frontend-review.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/frontend/SKILL.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/go-live-readiness/SKILL.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/go-live-readiness/agents/openai.yaml` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/go-live-readiness/references/release-checklist.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/project-management/SKILL.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/python/SKILL.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/regulatory-domain-review/SKILL.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/regulatory-domain-review/agents/openai.yaml` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/regulatory-domain-review/references/source-map.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/security/SKILL.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/security/agents/openai.yaml` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/skill-manager/SKILL.md` | EXEMPT | 0 | - | - | Skill assets |
| `copilot-skill/skills_index.md` | EXEMPT | 0 | - | - | Skill assets |
| `databricks.yml` | EXEMPT | 0 | - | - | Managed format |
| `databricks/notebooks/ui_volume_seed.ipynb` | EXEMPT | 0 | - | - | Unhandled format |
| `docs/help/README.md` | PASS | 27 | - | - | - |
| `docs/help/admin-operations-manual.md` | PASS | 2 | - | - | - |
| `docs/help/demo/master-demo-production-plan.md` | PASS | 159 | - | - | - |
| `docs/help/demo/master-demo-script.md` | PASS | 25 | - | - | - |
| `docs/help/demo/narration-pipeline.md` | PASS | 80 | - | - | - |
| `docs/help/demo/studio-workflow.md` | PASS | 47 | - | - | - |
| `docs/help/getting-started-guide.md` | PASS | 2 | - | - | - |
| `docs/help/integration-reference.md` | PASS | 2 | - | - | - |
| `docs/help/manuals/admin-configuration-guide.md` | PASS | 22 | - | - | - |
| `docs/help/manuals/approval-history-and-audit-guide.md` | PASS | 17 | - | - | - |
| `docs/help/manuals/first-day-quick-start.md` | PASS | 30 | - | - | - |
| `docs/help/manuals/glossary-and-faq.md` | PASS | 20 | - | - | - |
| `docs/help/manuals/report-catalog-and-definitions-guide.md` | PASS | 20 | - | - | - |
| `docs/help/manuals/requests-and-intake-guide.md` | PASS | 23 | - | - | - |
| `docs/help/manuals/submission-detail-guide.md` | PASS | 26 | - | - | - |
| `docs/help/manuals/user-manual.md` | PASS | 28 | - | - | - |
| `docs/help/presentation-voiceover-script.md` | PASS | 2 | - | - | - |
| `docs/help/role-onboarding-checklists.md` | PASS | 2 | - | - | - |
| `docs/help/support-sop-playbooks.md` | PASS | 2 | - | - | - |
| `docs/help/support/admin-operations-manual.md` | PASS | 18 | - | - | - |
| `docs/help/support/help-program-agent-roster.md` | PASS | 13 | - | - | - |
| `docs/help/support/role-onboarding-checklists.md` | PASS | 16 | - | - | - |
| `docs/help/support/support-sop-playbooks.md` | PASS | 19 | - | - | - |
| `docs/help/technical-architecture.md` | PASS | 2 | - | - | - |
| `docs/help/technical/integration-reference.md` | PASS | 44 | - | - | - |
| `docs/help/technical/technical-architecture.md` | PASS | 25 | - | - | - |
| `docs/help/user-manual.md` | PASS | 2 | - | - | - |
| `docs/help/walkthroughs-and-demos.md` | PASS | 2 | - | - | - |
| `docs/help/walkthroughs/admin-controls.md` | PASS | 11 | - | - | - |
| `docs/help/walkthroughs/analyst-submission-cycle.md` | PASS | 14 | - | - | - |
| `docs/help/walkthroughs/executive-summary-overview.md` | PASS | 21 | - | - | - |
| `docs/help/walkthroughs/master-cross-role-demo.md` | PASS | 21 | - | - | - |
| `docs/help/walkthroughs/reviewer-approval-cycle.md` | PASS | 12 | - | - | - |
| `docs/insight/Branding.pdf` | EXEMPT | 0 | - | - | Unhandled format |
| `docs/insight/RR Workflow V2 - Overview.pdf` | EXEMPT | 0 | - | - | Unhandled format |
| `docs/insight/RR Workflow V2 - Workflow-Adhocs.pdf` | EXEMPT | 0 | - | - | Unhandled format |
| `docs/insight/RR Workflow V2 - Workflow-New or Updated Reports.pdf` | EXEMPT | 0 | - | - | Unhandled format |
| `docs/insight/RR Workflow V2 - Workflow-Standard.pdf` | EXEMPT | 0 | - | - | Unhandled format |
| `docs/insight/end to end reporting.md` | PASS | 278 | - | - | - |
| `docs/reviews/approval-runtime-technical-design-2026-03-20.md` | PASS | 489 | - | - | - |
| `docs/reviews/end-to-end-reporting-gap-matrix-2026-03-20.md` | PASS | 125 | - | - | - |
| `docs/reviews/go-live-readiness-2026-03-26.md` | PASS | 67 | - | - | - |
| `docs/reviews/internal-workflow-automation-implementation-backlog-2026-03-20.md` | PASS | 431 | - | - | - |
| `docs/reviews/repo-file-audit-2026-03-19.md` | PASS | 265 | - | - | - |
| `docs/reviews/repo-file-audit-2026-03-20.md` | PASS | 265 | - | - | - |
| `docs/reviews/repo-file-audit-2026-03-22.md` | PASS | 549 | - | - | - |
| `docs/reviews/repo-file-audit-2026-03-23.md` | PASS | 546 | - | - | - |
| `docs/reviews/repo-file-audit-2026-03-25.md` | PASS | 523 | - | - | - |
| `docs/reviews/repo-file-audit-2026-03-26.md` | PASS | 979 | - | - | - |
| `docs/security/control-threat-evidence-map.md` | PASS | 19 | - | - | - |
| `docs/security/repo-threat-model.md` | PASS | 75 | - | - | - |
| `docs/security/security-concerns-authz-change-plan-2026-03-25.md` | PASS | 133 | - | - | - |
| `docs/security/security-control-review-2026-03-18.md` | PASS | 277 | - | - | - |
| `docs/security/security-ownership-map.md` | PASS | 55 | - | - | - |
| `docs/testing/TESTING_WORKFLOW.md` | PASS | 83 | - | - | - |
| `docs/testing/playwright-coverage-matrix.md` | PASS | 60 | - | - | - |
| `docs/testing/workflow-certification-inventory.md` | PASS | 23 | - | - | - |
| `guidelines/Guidelines.md` | PASS | 72 | - | - | - |
| `index.html` | EXEMPT | 0 | - | - | Managed format |
| `package-lock.json` | EXEMPT | 0 | - | - | Machine-managed artifact |
| `package.json` | EXEMPT | 0 | - | - | Managed format |
| `playwright.config.ts` | PASS | 33 | 200 | - | - |
| `playwright.databricks.config.ts` | PASS | 32 | 200 | - | - |
| `postcss.config.mjs` | PASS | 1 | 200 | - | - |
| `public/favicon.svg` | EXEMPT | 0 | - | - | Managed format |
| `public/help-demo/audio/admin-controls.wav` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/approval-inbox.wav` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/catalog-governance.wav` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/dashboard-priorities.wav` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/filing-governance.wav` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/manifest.json` | EXEMPT | 0 | - | - | Managed format |
| `public/help-demo/audio/reports-and-analytics.wav` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/requests-intake.wav` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/submission-detail.wav` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/submission-queue-bridge.wav` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/transcripts/admin-controls.txt` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/transcripts/approval-inbox.txt` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/transcripts/catalog-governance.txt` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/transcripts/dashboard-priorities.txt` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/transcripts/filing-governance.txt` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/transcripts/reports-and-analytics.txt` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/transcripts/requests-intake.txt` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/transcripts/submission-detail.txt` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/transcripts/submission-queue-bridge.txt` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/transcripts/workflow-runtime.txt` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/transcripts/workspace-orientation.txt` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/workflow-runtime.wav` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/audio/workspace-orientation.wav` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/video/manifest.json` | EXEMPT | 0 | - | - | Managed format |
| `public/help-demo/video/master-product-presentation-transcript.txt` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/video/master-product-presentation.mp4` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/video/master-product-presentation.vtt` | EXEMPT | 0 | - | - | Unhandled format |
| `public/help-demo/video/opening-slate.svg` | EXEMPT | 0 | - | - | Managed format |
| `public/video-studio/frontend/index.html` | EXEMPT | 0 | - | - | Managed format |
| `requirements.txt` | EXEMPT | 0 | - | - | Unhandled format |
| `resources/rrlms.app.yml` | EXEMPT | 0 | - | - | Managed format |
| `scripts/approval_runtime_backfill.py` | PASS | 55 | 300 | - | - |
| `scripts/backfill_submission_external_events.py` | PASS | 46 | 300 | - | - |
| `scripts/bootstrap_databricks_schema.py` | PASS | 202 | 300 | - | - |
| `scripts/bootstrap_perf_runtime.py` | PASS | 41 | 300 | - | - |
| `scripts/bootstrap_runtime.py` | PASS | 24 | 300 | - | - |
| `scripts/databricks_auth_support.py` | PASS | 140 | 300 | - | - |
| `scripts/databricks_bundle_deploy.ps1` | PASS | 35 | 300 | - | - |
| `scripts/databricks_bundle_validate.ps1` | PASS | 35 | 300 | - | - |
| `scripts/databricks_cli_support.ps1` | PASS | 144 | 300 | - | - |
| `scripts/databricks_deploy_app.ps1` | PASS | 39 | 300 | - | - |
| `scripts/databricks_run_local.ps1` | PASS | 39 | 300 | - | - |
| `scripts/databricks_seed_access_review_demo.ps1` | PASS | 139 | 300 | - | - |
| `scripts/databricks_seed_dummy_data.ps1` | PASS | 128 | 300 | - | - |
| `scripts/databricks_seed_showcase_demo.ps1` | PASS | 147 | 300 | - | - |
| `scripts/databricks_seed_ui_volume_data.ps1` | PASS | 138 | 300 | - | - |
| `scripts/databricks_sync.ps1` | PASS | 43 | 300 | - | - |
| `scripts/e2e/start-stack.mjs` | PASS | 150 | 300 | - | - |
| `scripts/generate_schema_sql.py` | PASS | 52 | 300 | - | - |
| `scripts/generate_security_ownership_map.py` | PASS | 190 | 300 | - | - |
| `scripts/generate_security_threat_model.py` | PASS | 117 | 300 | - | - |
| `scripts/generate_ui_volume_seed_notebook.py` | PASS | 243 | 300 | - | - |
| `scripts/repo_file_audit.py` | PASS | 122 | 300 | - | - |
| `scripts/repo_file_audit_architecture.py` | PASS | 35 | 300 | - | - |
| `scripts/repo_file_audit_support.py` | PASS | 144 | 300 | - | - |
| `scripts/run_background_automation.py` | PASS | 66 | 300 | - | - |
| `scripts/run_repo_verification.py` | PASS | 107 | 300 | - | - |
| `scripts/seed_access_review_demo.py` | PASS | 83 | 300 | - | - |
| `scripts/seed_runtime.py` | PASS | 33 | 300 | - | - |
| `scripts/seed_showcase_demo.py` | PASS | 87 | 300 | - | - |
| `scripts/seed_ui_volume_runtime.py` | PASS | 67 | 300 | - | - |
| `scripts/summarize_slow_logs.py` | PASS | 132 | 300 | - | - |
| `scripts/test_databricks_connection.py` | PASS | 149 | 300 | - | - |
| `scripts/update-tags.ps1` | PASS | 47 | 300 | - | - |
| `src/app/App.tsx` | PASS | 129 | 200 | - | - |
| `src/app/assets/brand/amerihealth-caritas-logo-tagline.png` | EXEMPT | 0 | - | - | Unhandled format |
| `src/app/assets/brand/amerihealth-caritas-logo.png` | EXEMPT | 0 | - | - | Unhandled format |
| `src/app/assets/brand/video-demo-generic-logo.svg` | EXEMPT | 0 | - | - | Managed format |
| `src/app/components/AccessDenied.tsx` | PASS | 130 | 300 | - | - |
| `src/app/components/AppShellHeader.tsx` | PASS | 14 | 300 | - | - |
| `src/app/components/AppStartupError.tsx` | PASS | 74 | 300 | - | - |
| `src/app/components/AppThemeProvider.tsx` | PASS | 10 | 300 | - | - |
| `src/app/components/BrandLockup.tsx` | PASS | 54 | 300 | - | - |
| `src/app/components/ERROR_HANDLING_README.md` | PASS | 267 | - | - | - |
| `src/app/components/EmailTemplateDesigner.tsx` | PASS | 8 | 300 | - | - |
| `src/app/components/ErrorBoundary.tsx` | PASS | 59 | 300 | - | - |
| `src/app/components/Footer.tsx` | PASS | 23 | 300 | - | - |
| `src/app/components/LOADING_README.md` | PASS | 213 | - | - | - |
| `src/app/components/Layout.tsx` | PASS | 187 | 300 | - | - |
| `src/app/components/SPLASH_README.md` | PASS | 71 | - | - | - |
| `src/app/components/Splash.tsx` | PASS | 80 | 300 | - | - |
| `src/app/components/UserAgreementModal.tsx` | PASS | 33 | 300 | - | - |
| `src/app/components/figma/ImageWithFallback.tsx` | PASS | 14 | 300 | - | - |
| `src/app/components/genie/GenieDrawer.tsx` | PASS | 193 | 300 | - | - |
| `src/app/components/genie/GenieDrawerHeader.tsx` | PASS | 32 | 300 | - | - |
| `src/app/components/genie/geniePresentation.tsx` | PASS | 67 | 300 | - | - |
| `src/app/components/layout/HelpGuideDialog.tsx` | PASS | 23 | 300 | - | - |
| `src/app/components/layout/LayoutAccessState.tsx` | PASS | 102 | 300 | - | - |
| `src/app/components/layout/SidebarAccountMenu.tsx` | PASS | 153 | 300 | - | - |
| `src/app/components/layout/UserAgreementDialog.tsx` | PASS | 126 | 300 | - | - |
| `src/app/components/layout/WorkspaceSidebar.tsx` | PASS | 98 | 300 | - | - |
| `src/app/components/layout/layoutNavigation.ts` | PASS | 41 | 300 | - | - |
| `src/app/components/ui/GlobalActivityIndicator.tsx` | PASS | 40 | 300 | - | - |
| `src/app/components/ui/LoadingScreen.tsx` | PASS | 59 | 300 | - | - |
| `src/app/components/ui/LoadingSpinner.tsx` | PASS | 32 | 300 | - | - |
| `src/app/components/ui/RouteTransitionFallback.tsx` | PASS | 11 | 300 | - | - |
| `src/app/components/ui/accordion.tsx` | PASS | 40 | 300 | - | - |
| `src/app/components/ui/alert-dialog.tsx` | PASS | 99 | 300 | - | - |
| `src/app/components/ui/alert.tsx` | PASS | 40 | 300 | - | - |
| `src/app/components/ui/aspect-ratio.tsx` | PASS | 7 | 300 | - | - |
| `src/app/components/ui/avatar.tsx` | PASS | 33 | 300 | - | - |
| `src/app/components/ui/badge.tsx` | PASS | 31 | 300 | - | - |
| `src/app/components/ui/breadcrumb.tsx` | PASS | 68 | 300 | - | - |
| `src/app/components/ui/button.tsx` | PASS | 42 | 300 | - | - |
| `src/app/components/ui/calendar.tsx` | PASS | 60 | 300 | - | - |
| `src/app/components/ui/card.tsx` | PASS | 51 | 300 | - | - |
| `src/app/components/ui/carousel.tsx` | PASS | 165 | 300 | - | - |
| `src/app/components/ui/chart.tsx` | PASS | 4 | 300 | - | - |
| `src/app/components/ui/chart/context.tsx` | PASS | 51 | 300 | - | - |
| `src/app/components/ui/chart/helpers.ts` | PASS | 26 | 300 | - | - |
| `src/app/components/ui/chart/legend.tsx` | PASS | 32 | 300 | - | - |
| `src/app/components/ui/chart/tooltip.tsx` | PASS | 73 | 300 | - | - |
| `src/app/components/ui/chart/types.ts` | PASS | 11 | 300 | - | - |
| `src/app/components/ui/checkbox.tsx` | PASS | 18 | 300 | - | - |
| `src/app/components/ui/collapsible.tsx` | PASS | 19 | 300 | - | - |
| `src/app/components/ui/command.tsx` | PASS | 113 | 300 | - | - |
| `src/app/components/ui/context-menu.tsx` | PASS | 161 | 300 | - | - |
| `src/app/components/ui/dialog.tsx` | PASS | 86 | 300 | - | - |
| `src/app/components/ui/drawer.tsx` | PASS | 83 | 300 | - | - |
| `src/app/components/ui/dropdown-menu.tsx` | PASS | 164 | 300 | - | - |
| `src/app/components/ui/empty-panel-state.tsx` | PASS | 3 | 300 | - | - |
| `src/app/components/ui/form.tsx` | PASS | 108 | 300 | - | - |
| `src/app/components/ui/hover-card.tsx` | PASS | 28 | 300 | - | - |
| `src/app/components/ui/input-otp.tsx` | PASS | 46 | 300 | - | - |
| `src/app/components/ui/input.tsx` | PASS | 13 | 300 | - | - |
| `src/app/components/ui/label.tsx` | PASS | 15 | 300 | - | - |
| `src/app/components/ui/menubar.tsx` | PASS | 180 | 300 | - | - |
| `src/app/components/ui/navigation-menu.tsx` | PASS | 107 | 300 | - | - |
| `src/app/components/ui/pagination.tsx` | PASS | 80 | 300 | - | - |
| `src/app/components/ui/popover.tsx` | PASS | 31 | 300 | - | - |
| `src/app/components/ui/progress.tsx` | PASS | 19 | 300 | - | - |
| `src/app/components/ui/radio-group.tsx` | PASS | 26 | 300 | - | - |
| `src/app/components/ui/resizable.tsx` | PASS | 34 | 300 | - | - |
| `src/app/components/ui/scroll-area.tsx` | PASS | 35 | 300 | - | - |
| `src/app/components/ui/select.tsx` | PASS | 116 | 300 | - | - |
| `src/app/components/ui/separator.tsx` | PASS | 19 | 300 | - | - |
| `src/app/components/ui/sheet.tsx` | PASS | 87 | 300 | - | - |
| `src/app/components/ui/sidebar-context.tsx` | PASS | 86 | 300 | - | - |
| `src/app/components/ui/sidebar-menu.tsx` | PASS | 171 | 300 | - | - |
| `src/app/components/ui/sidebar-sections.tsx` | PASS | 88 | 300 | - | - |
| `src/app/components/ui/sidebar-shell.tsx` | PASS | 110 | 300 | - | - |
| `src/app/components/ui/sidebar.tsx` | PASS | 25 | 300 | - | - |
| `src/app/components/ui/skeleton.tsx` | PASS | 100 | 300 | - | - |
| `src/app/components/ui/slider.tsx` | PASS | 41 | 300 | - | - |
| `src/app/components/ui/sonner.tsx` | PASS | 15 | 300 | - | - |
| `src/app/components/ui/switch.tsx` | PASS | 18 | 300 | - | - |
| `src/app/components/ui/table.tsx` | PASS | 65 | 300 | - | - |
| `src/app/components/ui/tabs.tsx` | PASS | 41 | 300 | - | - |
| `src/app/components/ui/textarea.tsx` | PASS | 10 | 300 | - | - |
| `src/app/components/ui/toggle-group.tsx` | PASS | 50 | 300 | - | - |
| `src/app/components/ui/toggle.tsx` | PASS | 31 | 300 | - | - |
| `src/app/components/ui/tooltip.tsx` | PASS | 36 | 300 | - | - |
| `src/app/components/ui/use-mobile.ts` | PASS | 14 | 300 | - | - |
| `src/app/components/ui/utils.ts` | PASS | 4 | 300 | - | - |
| `src/app/components/user-agreements/UserAgreementDocument.tsx` | PASS | 31 | 300 | - | - |
| `src/app/features/admin-config/AdminConfigAccessRequestsPanel.tsx` | PASS | 88 | 300 | - | - |
| `src/app/features/admin-config/AdminConfigAccessTab.tsx` | PASS | 152 | 300 | - | - |
| `src/app/features/admin-config/AdminConfigApprovalPoliciesTab.tsx` | PASS | 165 | 300 | - | - |
| `src/app/features/admin-config/AdminConfigDropdownsTab.tsx` | PASS | 105 | 300 | - | - |
| `src/app/features/admin-config/AdminConfigHolidaysTab.tsx` | PASS | 63 | 300 | - | - |
| `src/app/features/admin-config/AdminConfigNotificationsTab.tsx` | PASS | 95 | 300 | - | - |
| `src/app/features/admin-config/AdminConfigOperationsTab.tsx` | PASS | 59 | 300 | - | - |
| `src/app/features/admin-config/AdminConfigRolesTab.tsx` | PASS | 85 | 300 | - | - |
| `src/app/features/admin-config/AdminConfigSlaTab.tsx` | PASS | 70 | 300 | - | - |
| `src/app/features/admin-config/AdminConfigTabs.tsx` | PASS | 15 | 300 | - | - |
| `src/app/features/admin-config/AdminConfigUserAgreementsPanel.tsx` | PASS | 54 | 300 | - | - |
| `src/app/features/admin-config/adminConfigAccessState.ts` | PASS | 112 | 300 | - | - |
| `src/app/features/admin-config/adminConfigModels.ts` | PASS | 165 | 300 | - | - |
| `src/app/features/admin-config/adminConfigPageActions.ts` | PASS | 49 | 300 | - | - |
| `src/app/features/admin-config/adminConfigPageDerived.ts` | PASS | 71 | 300 | - | - |
| `src/app/features/admin-config/adminConfigPolicyOperationsState.ts` | PASS | 90 | 300 | - | - |
| `src/app/features/admin-config/adminConfigTabState.ts` | PASS | 167 | 300 | - | - |
| `src/app/features/admin-config/useAdminConfigPage.ts` | PASS | 179 | 300 | - | - |
| `src/app/features/approval-inbox/ApprovalInboxSummary.tsx` | PASS | 16 | 300 | - | - |
| `src/app/features/approval-inbox/ApprovalInboxTable.tsx` | PASS | 56 | 300 | - | - |
| `src/app/features/approval-inbox/useApprovalInboxPage.ts` | PASS | 46 | 300 | - | - |
| `src/app/features/email-designer/EmailTemplateBlockContentEditor.tsx` | PASS | 141 | 300 | - | - |
| `src/app/features/email-designer/EmailTemplateBlockSettings.tsx` | PASS | 47 | 300 | - | - |
| `src/app/features/email-designer/EmailTemplateBlockStyleEditor.tsx` | PASS | 130 | 300 | - | - |
| `src/app/features/email-designer/EmailTemplateBlockToolbar.tsx` | PASS | 16 | 300 | - | - |
| `src/app/features/email-designer/EmailTemplateDesignerCanvas.tsx` | PASS | 96 | 300 | - | - |
| `src/app/features/email-designer/EmailTemplateDesignerFeature.tsx` | PASS | 61 | 300 | - | - |
| `src/app/features/email-designer/EmailTemplateDesignerSettingsPanel.tsx` | PASS | 57 | 300 | - | - |
| `src/app/features/email-designer/EmailTemplateDesignerToolbar.tsx` | PASS | 59 | 300 | - | - |
| `src/app/features/email-designer/EmailTemplatePreviewModal.tsx` | PASS | 27 | 300 | - | - |
| `src/app/features/email-designer/emailDesignerConstants.ts` | PASS | 128 | 300 | - | - |
| `src/app/features/email-designer/emailDesignerParameters.ts` | PASS | 15 | 300 | - | - |
| `src/app/features/email-designer/emailDesignerState.ts` | PASS | 29 | 300 | - | - |
| `src/app/features/email-designer/emailDesignerTypes.ts` | PASS | 39 | 300 | - | - |
| `src/app/features/email-designer/useEmailTemplateDesigner.ts` | PASS | 146 | 300 | - | - |
| `src/app/features/help-guide/HelpGuideCenter.tsx` | PASS | 104 | 300 | - | - |
| `src/app/features/help-guide/HelpGuideLibrary.tsx` | PASS | 113 | 300 | - | - |
| `src/app/features/help-guide/HelpGuideMockScreens.tsx` | PASS | 1 | 300 | - | - |
| `src/app/features/help-guide/HelpGuideNarratedDemo.tsx` | PASS | 3 | 300 | - | - |
| `src/app/features/help-guide/PageWalkthroughLauncher.tsx` | PASS | 24 | 300 | - | - |
| `src/app/features/help-guide/content/demo-scenes/index.ts` | PASS | 28 | 300 | - | - |
| `src/app/features/help-guide/content/demo-scenes/scene01WorkspaceOrientation.ts` | PASS | 49 | 300 | - | - |
| `src/app/features/help-guide/content/demo-scenes/scene02Dashboard.ts` | PASS | 49 | 300 | - | - |
| `src/app/features/help-guide/content/demo-scenes/scene03Requests.ts` | PASS | 49 | 300 | - | - |
| `src/app/features/help-guide/content/demo-scenes/scene04Catalog.ts` | PASS | 49 | 300 | - | - |
| `src/app/features/help-guide/content/demo-scenes/scene05Submission.ts` | PASS | 49 | 300 | - | - |
| `src/app/features/help-guide/content/demo-scenes/scene05SubmissionQueue.ts` | PASS | 49 | 300 | - | - |
| `src/app/features/help-guide/content/demo-scenes/scene06Workflow.ts` | PASS | 49 | 300 | - | - |
| `src/app/features/help-guide/content/demo-scenes/scene07Filing.ts` | PASS | 49 | 300 | - | - |
| `src/app/features/help-guide/content/demo-scenes/scene08Reports.ts` | PASS | 49 | 300 | - | - |
| `src/app/features/help-guide/content/demo-scenes/scene09Admin.ts` | PASS | 49 | 300 | - | - |
| `src/app/features/help-guide/content/demo-scenes/scene09ApprovalInbox.ts` | PASS | 49 | 300 | - | - |
| `src/app/features/help-guide/content/documents/index.ts` | PASS | 32 | 300 | - | - |
| `src/app/features/help-guide/content/documents/manuals/adminConfigurationGuide.ts` | PASS | 34 | 300 | - | - |
| `src/app/features/help-guide/content/documents/manuals/approvalHistoryAndAuditGuide.ts` | PASS | 33 | 300 | - | - |
| `src/app/features/help-guide/content/documents/manuals/firstDayQuickStart.ts` | PASS | 39 | 300 | - | - |
| `src/app/features/help-guide/content/documents/manuals/glossaryAndFaq.ts` | PASS | 37 | 300 | - | - |
| `src/app/features/help-guide/content/documents/manuals/reportCatalogAndDefinitionsGuide.ts` | PASS | 36 | 300 | - | - |
| `src/app/features/help-guide/content/documents/manuals/requestsAndIntakeGuide.ts` | PASS | 35 | 300 | - | - |
| `src/app/features/help-guide/content/documents/manuals/submissionDetailGuide.ts` | PASS | 35 | 300 | - | - |
| `src/app/features/help-guide/content/documents/manuals/userManual.ts` | PASS | 39 | 300 | - | - |
| `src/app/features/help-guide/content/documents/support/adminOperationsManual.ts` | PASS | 27 | 300 | - | - |
| `src/app/features/help-guide/content/documents/support/helpProgramAgentRoster.ts` | PASS | 20 | 300 | - | - |
| `src/app/features/help-guide/content/documents/support/roleOnboardingChecklists.ts` | PASS | 33 | 300 | - | - |
| `src/app/features/help-guide/content/documents/support/supportSopPlaybooks.ts` | PASS | 26 | 300 | - | - |
| `src/app/features/help-guide/content/documents/technical/integrationReference.ts` | PASS | 26 | 300 | - | - |
| `src/app/features/help-guide/content/documents/technical/technicalArchitecture.ts` | PASS | 26 | 300 | - | - |
| `src/app/features/help-guide/content/walkthroughs/adminControls.ts` | PASS | 14 | 300 | - | - |
| `src/app/features/help-guide/content/walkthroughs/analystSubmissionCycle.ts` | PASS | 14 | 300 | - | - |
| `src/app/features/help-guide/content/walkthroughs/executiveSummaryOverview.ts` | PASS | 111 | 300 | - | - |
| `src/app/features/help-guide/content/walkthroughs/index.ts` | PASS | 31 | 300 | - | - |
| `src/app/features/help-guide/content/walkthroughs/masterCrossRoleDemo.ts` | PASS | 110 | 300 | - | - |
| `src/app/features/help-guide/content/walkthroughs/reviewerApprovalCycle.ts` | PASS | 14 | 300 | - | - |
| `src/app/features/help-guide/content/walkthroughs/showcaseConstants.ts` | PASS | 4 | 300 | - | - |
| `src/app/features/help-guide/demo/DemoPreviewStage.tsx` | PASS | 63 | 300 | - | - |
| `src/app/features/help-guide/demo/HelpGuideDemoPlayer.tsx` | PASS | 184 | 300 | - | - |
| `src/app/features/help-guide/demo/HelpGuideDemoStudio.tsx` | PASS | 115 | 300 | - | - |
| `src/app/features/help-guide/demo/HelpGuidePresentationRuntime.tsx` | PASS | 73 | 300 | - | - |
| `src/app/features/help-guide/demo/HelpGuideStudioCapturePanel.tsx` | PASS | 116 | 300 | - | - |
| `src/app/features/help-guide/demo/HelpGuideStudioMarkupPanel.tsx` | PASS | 160 | 300 | - | - |
| `src/app/features/help-guide/demo/HelpGuideStudioTranscriptEditor.tsx` | PASS | 264 | 300 | - | - |
| `src/app/features/help-guide/demo/RecordedHelpGuideDemoPlayer.tsx` | PASS | 147 | 300 | - | - |
| `src/app/features/help-guide/demo/demoStudioTypes.ts` | PASS | 15 | 300 | - | - |
| `src/app/features/help-guide/demo/useHelpGuideDemoPlayer.ts` | PASS | 150 | 300 | - | - |
| `src/app/features/help-guide/helpGuideContent.ts` | PASS | 15 | 300 | - | - |
| `src/app/features/help-guide/helpGuidePaths.ts` | PASS | 6 | 300 | - | - |
| `src/app/features/help-guide/helpGuideRegistry.ts` | PASS | 17 | 300 | - | - |
| `src/app/features/help-guide/helpGuideTypes.ts` | PASS | 132 | 300 | - | - |
| `src/app/features/help-guide/pageWalkthroughLaunchers.ts` | PASS | 135 | 300 | - | - |
| `src/app/features/help-guide/previews/AdminPreview.tsx` | PASS | 10 | 300 | - | - |
| `src/app/features/help-guide/previews/AnalyticsPreview.tsx` | PASS | 11 | 300 | - | - |
| `src/app/features/help-guide/previews/ApprovalInboxPreview.tsx` | PASS | 10 | 300 | - | - |
| `src/app/features/help-guide/previews/CatalogPreview.tsx` | PASS | 11 | 300 | - | - |
| `src/app/features/help-guide/previews/DashboardPreview.tsx` | PASS | 19 | 300 | - | - |
| `src/app/features/help-guide/previews/FilingGovernancePreview.tsx` | PASS | 10 | 300 | - | - |
| `src/app/features/help-guide/previews/HelpCenterPreview.tsx` | PASS | 11 | 300 | - | - |
| `src/app/features/help-guide/previews/ReportsAnalyticsPreview.tsx` | PASS | 18 | 300 | - | - |
| `src/app/features/help-guide/previews/RequestsPreview.tsx` | PASS | 11 | 300 | - | - |
| `src/app/features/help-guide/previews/SubmissionOverviewPreview.tsx` | PASS | 11 | 300 | - | - |
| `src/app/features/help-guide/previews/SubmissionQueuePreview.tsx` | PASS | 16 | 300 | - | - |
| `src/app/features/help-guide/previews/SubmissionWorkflowPreview.tsx` | PASS | 10 | 300 | - | - |
| `src/app/features/help-guide/previews/index.tsx` | PASS | 36 | 300 | - | - |
| `src/app/features/help-guide/previews/previewShell.tsx` | PASS | 89 | 300 | - | - |
| `src/app/features/help-guide/training/TrainingModeOverlay.tsx` | PASS | 120 | 300 | - | - |
| `src/app/features/help-guide/training/trainingMode.ts` | PASS | 41 | 300 | - | - |
| `src/app/features/help-guide/useHelpDemoVideoManifest.ts` | PASS | 94 | 300 | - | - |
| `src/app/features/help-guide/useNarrationAssetManifest.ts` | PASS | 108 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogBasicInfoTab.tsx` | PASS | 74 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogDatePicker.tsx` | PASS | 71 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogDetailModal.tsx` | PASS | 73 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogDiscussionPanel.tsx` | PASS | 42 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogFormHeader.tsx` | PASS | 61 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogLayoutColumnsEditor.tsx` | PASS | 112 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogLayoutSectionsEditor.tsx` | PASS | 60 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogLayoutTab.tsx` | PASS | 22 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogLayoutTemplateEditor.tsx` | PASS | 44 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogLayoutTemplateList.tsx` | PASS | 65 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogLayoutTemplateSettings.tsx` | PASS | 96 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogNotesTab.tsx` | PASS | 56 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogScheduleTab.tsx` | PASS | 158 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogSqlTab.tsx` | PASS | 77 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogStorageTab.tsx` | PASS | 71 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogSubmissionModal.tsx` | PASS | 177 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogTable.tsx` | PASS | 79 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogWorkflowApprovalFields.tsx` | PASS | 162 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogWorkflowStepCard.tsx` | PASS | 93 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogWorkflowStepFields.tsx` | PASS | 113 | 300 | - | - |
| `src/app/features/report-catalog/ReportCatalogWorkflowTab.tsx` | PASS | 97 | 300 | - | - |
| `src/app/features/report-catalog/reportCatalogFormDerived.ts` | PASS | 64 | 300 | - | - |
| `src/app/features/report-catalog/reportCatalogFormLayoutActions.ts` | PASS | 121 | 300 | - | - |
| `src/app/features/report-catalog/reportCatalogFormLayoutHandlers.ts` | PASS | 88 | 300 | - | - |
| `src/app/features/report-catalog/reportCatalogFormLoaderState.ts` | PASS | 168 | 300 | - | - |
| `src/app/features/report-catalog/reportCatalogFormModels.ts` | PASS | 115 | 300 | - | - |
| `src/app/features/report-catalog/reportCatalogFormStateDefaults.ts` | PASS | 34 | 300 | - | - |
| `src/app/features/report-catalog/reportCatalogFormSupportActions.ts` | PASS | 69 | 300 | - | - |
| `src/app/features/report-catalog/reportCatalogFormSupportHandlers.ts` | PASS | 115 | 300 | - | - |
| `src/app/features/report-catalog/reportCatalogFormTabs.ts` | PASS | 33 | 300 | - | - |
| `src/app/features/report-catalog/reportCatalogFormUtils.ts` | PASS | 185 | 300 | - | - |
| `src/app/features/report-catalog/reportCatalogFormWorkflowActions.ts` | PASS | 125 | 300 | - | - |
| `src/app/features/report-catalog/reportCatalogFormWorkflowHandlers.ts` | PASS | 48 | 300 | - | - |
| `src/app/features/report-catalog/reportCatalogLayoutTabTypes.ts` | PASS | 33 | 300 | - | - |
| `src/app/features/report-catalog/reportCatalogPageUtils.ts` | PASS | 138 | 300 | - | - |
| `src/app/features/report-catalog/useReportCatalogFormLoader.ts` | PASS | 135 | 300 | - | - |
| `src/app/features/report-catalog/useReportCatalogFormPage.ts` | PASS | 108 | 300 | - | - |
| `src/app/features/report-catalog/useReportCatalogFormState.ts` | PASS | 190 | 300 | - | - |
| `src/app/features/reports/ReportPanelShell.tsx` | PASS | 17 | 300 | - | - |
| `src/app/features/reports/ReportsContent.tsx` | PASS | 66 | 300 | - | - |
| `src/app/features/reports/ReportsFiltersPanel.tsx` | PASS | 59 | 300 | - | - |
| `src/app/features/reports/ReportsOverviewPanels.tsx` | PASS | 124 | 300 | - | - |
| `src/app/features/reports/ReportsRiskPanels.tsx` | PASS | 73 | 300 | - | - |
| `src/app/features/reports/ReportsSidebar.tsx` | PASS | 55 | 300 | - | - |
| `src/app/features/reports/reportTypes.ts` | PASS | 61 | 300 | - | - |
| `src/app/features/reports/reportUtils.ts` | PASS | 36 | 300 | - | - |
| `src/app/features/reports/useReportsAnalytics.ts` | PASS | 30 | 300 | - | - |
| `src/app/features/requests/RequestsWorkspace.tsx` | PASS | 705 | 800 | - | - |
| `src/app/features/requests/requestModels.ts` | PASS | 167 | 800 | - | - |
| `src/app/features/requests/useRequestsPage.ts` | PASS | 263 | 800 | - | - |
| `src/app/features/submission-detail/SubmissionActivityTab.tsx` | PASS | 22 | 300 | - | - |
| `src/app/features/submission-detail/SubmissionApprovalModal.tsx` | PASS | 115 | 300 | - | - |
| `src/app/features/submission-detail/SubmissionArtifactModal.tsx` | PASS | 56 | 300 | - | - |
| `src/app/features/submission-detail/SubmissionCommentsPanel.tsx` | PASS | 38 | 300 | - | - |
| `src/app/features/submission-detail/SubmissionDetailHeader.tsx` | PASS | 75 | 300 | - | - |
| `src/app/features/submission-detail/SubmissionFilingTab.tsx` | PASS | 142 | 300 | - | - |
| `src/app/features/submission-detail/SubmissionOverviewTab.tsx` | PASS | 90 | 300 | - | - |
| `src/app/features/submission-detail/SubmissionTaskModal.tsx` | PASS | 55 | 300 | - | - |
| `src/app/features/submission-detail/SubmissionWorkItemsTab.tsx` | PASS | 137 | 300 | - | - |
| `src/app/features/submission-detail/SubmissionWorkflowTab.tsx` | PASS | 200 | 300 | - | - |
| `src/app/features/submission-detail/submissionDetailDefaults.ts` | PASS | 73 | 300 | - | - |
| `src/app/features/submission-detail/submissionDetailDerived.ts` | PASS | 60 | 300 | - | - |
| `src/app/features/submission-detail/submissionDetailModels.ts` | PASS | 86 | 300 | - | - |
| `src/app/features/submission-detail/submissionDetailOptions.ts` | PASS | 46 | 300 | - | - |
| `src/app/features/submission-detail/submissionDetailPageHandlers.ts` | PASS | 140 | 300 | - | - |
| `src/app/features/submission-detail/submissionDetailTaskMutationState.ts` | PASS | 24 | 300 | - | - |
| `src/app/features/submission-detail/submissionDetailUi.tsx` | PASS | 150 | 300 | - | - |
| `src/app/features/submission-detail/submissionDetailWorkItemHandlers.ts` | PASS | 178 | 300 | - | - |
| `src/app/features/submission-detail/submissionDetailWorkflowHandlers.ts` | PASS | 262 | 300 | - | - |
| `src/app/features/submission-detail/useSubmissionDetailData.ts` | PASS | 43 | 300 | - | - |
| `src/app/features/submission-detail/useSubmissionDetailPage.ts` | PASS | 197 | 300 | - | - |
| `src/app/features/submission-queue/SubmissionQueueTable.tsx` | PASS | 65 | 300 | - | - |
| `src/app/features/submission-queue/submissionQueueExport.ts` | PASS | 44 | 300 | - | - |
| `src/app/lib/accessBootstrap.ts` | PASS | 21 | 200 | - | - |
| `src/app/lib/accessPolicy.tsx` | PASS | 69 | 200 | - | - |
| `src/app/lib/activityContext.tsx` | PASS | 29 | 200 | - | - |
| `src/app/lib/activityNarratives.ts` | PASS | 77 | 200 | - | - |
| `src/app/lib/activitySession.ts` | PASS | 11 | 200 | - | - |
| `src/app/lib/activityStore.ts` | PASS | 60 | 200 | - | - |
| `src/app/lib/activityTypes.ts` | PASS | 33 | 200 | - | - |
| `src/app/lib/analytics-models/reportsMappers.ts` | PASS | 101 | 200 | - | - |
| `src/app/lib/analytics-models/summaryMappers.ts` | PASS | 43 | 200 | - | - |
| `src/app/lib/analytics-models/types.ts` | PASS | 83 | 200 | - | - |
| `src/app/lib/analyticsModels.ts` | PASS | 3 | 200 | - | - |
| `src/app/lib/api.ts` | PASS | 68 | 200 | - | - |
| `src/app/lib/apiTracking.ts` | PASS | 116 | 200 | - | - |
| `src/app/lib/approvalRuntimeDisplay.ts` | PASS | 84 | 200 | - | - |
| `src/app/lib/approvalTargets.ts` | PASS | 53 | 200 | - | - |
| `src/app/lib/brand.ts` | PASS | 50 | 200 | - | - |
| `src/app/lib/demoStudioTranscriptUtils.ts` | PASS | 77 | 200 | - | - |
| `src/app/lib/domain.ts` | PASS | 82 | 200 | - | - |
| `src/app/lib/download.ts` | PASS | 56 | 200 | - | - |
| `src/app/lib/email-template-rendering/html.ts` | PASS | 103 | 200 | - | - |
| `src/app/lib/email-template-rendering/preview.tsx` | PASS | 100 | 200 | - | - |
| `src/app/lib/email-template-rendering/sanitization.ts` | PASS | 65 | 200 | - | - |
| `src/app/lib/email-template-rendering/types.ts` | PASS | 13 | 200 | - | - |
| `src/app/lib/emailTemplateRendering.tsx` | PASS | 3 | 200 | - | - |
| `src/app/lib/genieApi.ts` | PASS | 63 | 200 | - | - |
| `src/app/lib/presentationMode.ts` | PASS | 23 | 200 | - | - |
| `src/app/lib/requestCache.ts` | PASS | 38 | 200 | - | - |
| `src/app/lib/rrlms-api/accessApi.ts` | PASS | 23 | 200 | - | - |
| `src/app/lib/rrlms-api/adminApi.ts` | PASS | 100 | 200 | - | - |
| `src/app/lib/rrlms-api/analyticsApi.ts` | PASS | 23 | 200 | - | - |
| `src/app/lib/rrlms-api/catalogApi.ts` | PASS | 55 | 200 | - | - |
| `src/app/lib/rrlms-api/emailTemplatesApi.ts` | PASS | 23 | 200 | - | - |
| `src/app/lib/rrlms-api/requestsApi.ts` | PASS | 74 | 200 | - | - |
| `src/app/lib/rrlms-api/shared.ts` | PASS | 12 | 200 | - | - |
| `src/app/lib/rrlms-api/submissionApprovalApi.ts` | PASS | 49 | 200 | - | - |
| `src/app/lib/rrlms-api/submissionGovernanceApi.ts` | PASS | 49 | 200 | - | - |
| `src/app/lib/rrlms-api/submissionsApi.ts` | PASS | 66 | 200 | - | - |
| `src/app/lib/rrlms-models/accessMappers.ts` | PASS | 67 | 200 | - | - |
| `src/app/lib/rrlms-models/accessTypes.ts` | PASS | 40 | 200 | - | - |
| `src/app/lib/rrlms-models/adminConfigDataMapper.ts` | PASS | 51 | 200 | - | - |
| `src/app/lib/rrlms-models/adminMappers.ts` | PASS | 10 | 200 | - | - |
| `src/app/lib/rrlms-models/adminRecordMappers.ts` | PASS | 170 | 200 | - | - |
| `src/app/lib/rrlms-models/adminTypes.ts` | PASS | 133 | 200 | - | - |
| `src/app/lib/rrlms-models/catalogLayoutMappers.ts` | PASS | 116 | 200 | - | - |
| `src/app/lib/rrlms-models/catalogRecordMappers.ts` | PASS | 114 | 200 | - | - |
| `src/app/lib/rrlms-models/catalogTypes.ts` | PASS | 124 | 200 | - | - |
| `src/app/lib/rrlms-models/catalogWorkflowTypes.ts` | PASS | 44 | 200 | - | - |
| `src/app/lib/rrlms-models/dashboardMappers.ts` | PASS | 59 | 200 | - | - |
| `src/app/lib/rrlms-models/dashboardTypes.ts` | PASS | 35 | 200 | - | - |
| `src/app/lib/rrlms-models/display.ts` | PASS | 20 | 200 | - | - |
| `src/app/lib/rrlms-models/requestMappers.ts` | PASS | 124 | 200 | - | - |
| `src/app/lib/rrlms-models/requestTypes.ts` | PASS | 89 | 200 | - | - |
| `src/app/lib/rrlms-models/sharedTypes.ts` | PASS | 3 | 200 | - | - |
| `src/app/lib/rrlms-models/submissionApprovalTypes.ts` | PASS | 64 | 200 | - | - |
| `src/app/lib/rrlms-models/submissionDetailMappers.ts` | PASS | 191 | 200 | - | - |
| `src/app/lib/rrlms-models/submissionDetailRecordMappers.ts` | PASS | 69 | 200 | - | - |
| `src/app/lib/rrlms-models/submissionGovernanceTypes.ts` | PASS | 65 | 200 | - | - |
| `src/app/lib/rrlms-models/submissionMappers.ts` | PASS | 5 | 200 | - | - |
| `src/app/lib/rrlms-models/submissionQueueMappers.ts` | PASS | 83 | 200 | - | - |
| `src/app/lib/rrlms-models/submissionTypes.ts` | PASS | 142 | 200 | - | - |
| `src/app/lib/rrlms-models/valueCoercion.ts` | PASS | 46 | 200 | - | - |
| `src/app/lib/rrlmsApi.ts` | PASS | 8 | 200 | - | - |
| `src/app/lib/rrlmsModels.ts` | PASS | 15 | 200 | - | - |
| `src/app/lib/runtimeStatus.ts` | PASS | 81 | 200 | - | - |
| `src/app/lib/startupData.ts` | PASS | 11 | 200 | - | - |
| `src/app/lib/startupSession.ts` | PASS | 57 | 200 | - | - |
| `src/app/lib/submissionSla.ts` | PASS | 43 | 200 | - | - |
| `src/app/lib/useTrackedCachedResource.ts` | PASS | 150 | 200 | - | - |
| `src/app/pages/AdminConfig.tsx` | PASS | 111 | 250 | - | - |
| `src/app/pages/Analytics.tsx` | PASS | 125 | 250 | - | - |
| `src/app/pages/ApprovalHistory.tsx` | PASS | 150 | 250 | - | - |
| `src/app/pages/ApprovalInbox.tsx` | PASS | 24 | 250 | - | - |
| `src/app/pages/AuditLog.tsx` | PASS | 157 | 250 | - | - |
| `src/app/pages/Dashboard.tsx` | PASS | 126 | 250 | - | - |
| `src/app/pages/EmailTemplates.tsx` | PASS | 229 | 250 | - | - |
| `src/app/pages/ErrorPage.tsx` | PASS | 72 | 250 | - | - |
| `src/app/pages/HelpCenter.tsx` | PASS | 9 | 250 | - | - |
| `src/app/pages/HelpDemoFullscreen.tsx` | PASS | 3 | 250 | - | - |
| `src/app/pages/HelpDemoPresentation.tsx` | PASS | 3 | 250 | - | - |
| `src/app/pages/HelpDemoStudio.tsx` | PASS | 3 | 250 | - | - |
| `src/app/pages/HelpDemoStudioCapture.tsx` | PASS | 8 | 250 | - | - |
| `src/app/pages/NotFound.tsx` | PASS | 21 | 250 | - | - |
| `src/app/pages/ReportCatalog.tsx` | PASS | 181 | 250 | - | - |
| `src/app/pages/ReportCatalogForm.tsx` | PASS | 118 | 250 | - | - |
| `src/app/pages/Reports.tsx` | PASS | 81 | 250 | - | - |
| `src/app/pages/ReportsAnalytics.tsx` | PASS | 3 | 250 | - | - |
| `src/app/pages/Requests.tsx` | PASS | 3 | 250 | - | - |
| `src/app/pages/SubmissionDetail.tsx` | PASS | 232 | 250 | - | - |
| `src/app/pages/SubmissionQueue.tsx` | PASS | 202 | 250 | - | - |
| `src/app/pages/VideoStudio.tsx` | PASS | 3 | 250 | - | - |
| `src/app/pages/index.ts` | PASS | 14 | 250 | - | - |
| `src/app/routes.tsx` | PASS | 153 | 250 | - | - |
| `src/main.tsx` | PASS | 5 | 200 | - | - |
| `src/styles/email-designer.css` | PASS | 27 | 200 | - | - |
| `src/styles/fonts.css` | PASS | 4 | 200 | - | - |
| `src/styles/index.css` | PASS | 3 | 200 | - | - |
| `src/styles/tailwind.css` | PASS | 3 | 200 | - | - |
| `src/styles/theme-base.css` | PASS | 57 | 200 | - | - |
| `src/styles/theme-tokens.css` | PASS | 86 | 200 | - | - |
| `src/styles/theme.css` | PASS | 43 | 200 | - | - |
| `start-local-testing.bat` | EXEMPT | 0 | - | - | Managed format |
| `testing/README.md` | PASS | 256 | - | - | - |
| `testing/certification_shared.mjs` | PASS | 138 | 300 | - | - |
| `testing/run-backend.mjs` | PASS | 60 | 300 | - | - |
| `testing/run-certification-hosted.mjs` | PASS | 104 | 300 | - | - |
| `testing/run-certification-local.mjs` | PASS | 168 | 300 | - | - |
| `testing/run-e2e.mjs` | PASS | 107 | 300 | - | - |
| `testing/run-unit.mjs` | PASS | 96 | 300 | - | - |
| `testing/run.mjs` | PASS | 93 | 300 | - | - |
| `testing/security/README.md` | PASS | 77 | - | - | - |
| `testing/security/docs/compliance-mapping.md` | PASS | 37 | - | - | - |
| `testing/security/index.html` | EXEMPT | 0 | - | - | Managed format |
| `testing/security/launch.bat` | EXEMPT | 0 | - | - | Managed format |
| `testing/security/launch.mjs` | PASS | 70 | 300 | - | - |
| `testing/security/metadata.mjs` | PASS | 117 | 300 | - | - |
| `testing/security/report-html.mjs` | PASS | 192 | 300 | - | - |
| `testing/security/run.mjs` | PASS | 122 | 300 | - | - |
| `testing/security/runner.mjs` | PASS | 282 | 300 | - | - |
| `testing/security/server.mjs` | PASS | 119 | 300 | - | - |
| `testing/security/suites/01-auth-authz.mjs` | PASS | 145 | 300 | - | - |
| `testing/security/suites/02-api-headers.mjs` | PASS | 130 | 300 | - | - |
| `testing/security/suites/03-access-control.mjs` | PASS | 120 | 300 | - | - |
| `testing/security/suites/04-input-validation.mjs` | PASS | 180 | 300 | - | - |
| `testing/security/suites/05-data-protection.mjs` | PASS | 130 | 300 | - | - |
| `testing/security/suites/06-audit-logging.mjs` | PASS | 133 | 300 | - | - |
| `testing/security/suites/07-session-security.mjs` | PASS | 114 | 300 | - | - |
| `testing/security/suites/08-error-handling.mjs` | PASS | 112 | 300 | - | - |
| `testing/security/suites/09-transport-security.mjs` | PASS | 101 | 300 | - | - |
| `testing/security/suites/10-dependency-audit.mjs` | PASS | 146 | 300 | - | - |
| `testing/security/suites/_shared.mjs` | PASS | 38 | 300 | - | - |
| `tests/databricks-e2e/smoke/authenticated-shell.spec.ts` | PASS | 58 | 300 | - | - |
| `tests/databricks-e2e/smoke/preauth-guard.spec.ts` | PASS | 19 | 300 | - | - |
| `tests/databricks-e2e/support/databricksAuth.ts` | PASS | 99 | 300 | - | - |
| `tests/databricks-e2e/support/hostedRouteReview.ts` | PASS | 167 | 300 | - | - |
| `tests/e2e/admin-config.spec.ts` | PASS | 119 | 300 | - | - |
| `tests/e2e/audit-approval-history.spec.ts` | PASS | 46 | 300 | - | - |
| `tests/e2e/dashboard-analytics.spec.ts` | PASS | 33 | 300 | - | - |
| `tests/e2e/email-templates.spec.ts` | PASS | 75 | 300 | - | - |
| `tests/e2e/fixtures/actors.ts` | PASS | 29 | 300 | - | - |
| `tests/e2e/help-center.spec.ts` | PASS | 36 | 300 | - | - |
| `tests/e2e/help-demo-fullscreen.spec.ts` | PASS | 15 | 300 | - | - |
| `tests/e2e/help-demo-presentation.spec.ts` | PASS | 43 | 300 | - | - |
| `tests/e2e/page-walkthrough-launcher.spec.ts` | PASS | 17 | 300 | - | - |
| `tests/e2e/production-readiness-full-coverage.spec.ts` | PASS | 250 | 300 | - | - |
| `tests/e2e/report-catalog.spec.ts` | PASS | 141 | 300 | - | - |
| `tests/e2e/reports.spec.ts` | PASS | 28 | 300 | - | - |
| `tests/e2e/shell-navigation.spec.ts` | PASS | 109 | 300 | - | - |
| `tests/e2e/submission-queue.spec.ts` | PASS | 24 | 300 | - | - |
| `tests/e2e/submission-workflow.spec.ts` | PASS | 244 | 300 | - | - |
| `tests/e2e/support/actors.ts` | PASS | 47 | 300 | - | - |
| `tests/e2e/support/app.ts` | PASS | 59 | 300 | - | - |
| `tests/e2e/support/certificationEvidence.ts` | PASS | 90 | 300 | - | - |
| `tests/e2e/support/productionReadinessCoverage.ts` | PASS | 152 | 300 | - | - |
| `tests/e2e/support/submissionWorkflow.ts` | PASS | 90 | 300 | - | - |
| `tests/load/rrlms_shared.js` | PASS | 153 | 300 | - | - |
| `tests/load/rrlms_smoke.js` | PASS | 6 | 300 | - | - |
| `tests/load/rrlms_soak.js` | PASS | 6 | 300 | - | - |
| `tests/load/rrlms_spike.js` | PASS | 8 | 300 | - | - |
| `tests/load/rrlms_step.js` | PASS | 8 | 300 | - | - |
| `tests/unit/approvalRuntimeDisplay.test.ts` | PASS | 99 | 300 | - | - |
| `tests/unit/dashboardMappers.test.ts` | PASS | 82 | 300 | - | - |
| `tests/unit/demoStudioTranscriptUtils.test.mjs` | PASS | 164 | 300 | - | - |
| `tests/unit/display.test.ts` | PASS | 62 | 300 | - | - |
| `tests/unit/help-guide.manifests.test.mjs` | PASS | 24 | 300 | - | - |
| `tests/unit/loadTsModule.mjs` | PASS | 24 | 300 | - | - |
| `tests/unit/page-walkthrough-launchers.test.mjs` | PASS | 22 | 300 | - | - |
| `tests/unit/reportCatalogFormUtils.test.ts` | PASS | 11 | 300 | - | - |
| `tests/unit/requestPayloadBuilders.test.ts` | PASS | 124 | 300 | - | - |
| `tests/unit/startupSession.test.ts` | PASS | 58 | 300 | - | - |
| `tests/unit/submissionQueueMappers.test.ts` | PASS | 117 | 300 | - | - |
| `tests/unit/submissionSla.test.ts` | PASS | 66 | 300 | - | - |
| `tests/unit/training-mode.test.mjs` | PASS | 32 | 300 | - | - |
| `tests/unit/valueCoercion.test.ts` | PASS | 106 | 300 | - | - |
| `tests/unit/vitest.setup.ts` | PASS | 1 | 300 | - | - |
| `tsconfig.json` | EXEMPT | 0 | - | - | Managed format |
| `video-studio/frontend/index.html` | EXEMPT | 0 | - | - | Managed format |
| `video-studio/package.json` | EXEMPT | 0 | - | - | Managed format |
| `video-studio/scripts/build_static_frontend.mjs` | PASS | 10 | 200 | - | - |
| `video-studio/scripts/dev_server.mjs` | PASS | 30 | 200 | - | - |
| `video-studio/scripts/generate_help_demo_audio.py` | PASS | 170 | 200 | - | - |
| `video-studio/scripts/generate_help_demo_video.mjs` | PASS | 12 | 200 | - | - |
| `video-studio/scripts/help_demo_kokoro_provider.py` | PASS | 49 | 200 | - | - |
| `video-studio/video-studio.bat` | EXEMPT | 0 | - | - | Managed format |
| `vite.config.ts` | PASS | 22 | 200 | - | - |
| `vitest.config.ts` | PASS | 12 | 200 | - | - |
