# Playwright Coverage Matrix

Breadcrumbs: docs > testing > playwright coverage matrix

## Purpose

Describe the playwright coverage matrix contract and maintenance guidance for this repository area.


## Summary

- Scope: current routed user-facing functions exercised through the live React app and Python backend.
- Runtime: built frontend served by `backend/app`, seeded disposable SQLite database per run, Chromium only, serial execution.
- Totals:
  - `Covered`: 40
  - `Covered with limitation`: 0
  - `Not implemented in UI`: 0
  - `Backend-only / not reachable from UI`: 0
  - `Deferred`: 0

## Gap Overview

- No uncovered routed user-facing functions remain in the current Playwright matrix.
- Downloads are validated through Playwright `download` events and suggested filenames; OS-native save dialogs are not treated as separate application functions.
- Backend-only helpers and retired demo surfaces are excluded from this routed-surface matrix by design.

## Matrix

| Route / Page | Actor | User-visible function | Spec / Test ID | Status | Note |
| --- | --- | --- | --- | --- | --- |
| Shell layout | Admin | Sidebar collapse and expand | `shell-navigation.spec.ts` / `shell-nav-001` | Covered | Uses the real shared shell controls. |
| Shell layout | Admin | Primary and admin route navigation | `shell-navigation.spec.ts` / `shell-nav-001` | Covered | Covers all sidebar-linked routed destinations. |
| `*` / Not Found | Admin | Unknown-route fallback | `shell-navigation.spec.ts` / `shell-nav-001` | Covered | Validates the route-level 404 surface. |
| `/reports-analytics` | Admin | Alias route redirect to analytics | `shell-navigation.spec.ts` / `shell-nav-001` | Covered | Confirms the alias resolves through the routed app. |
| `/` Dashboard | Manager | Live auth banner and summary metrics | `dashboard-analytics.spec.ts` / `dashboard-001` | Covered | Uses seeded forwarded-identity headers. |
| `/` Dashboard | Manager | Pending approvals and upcoming deadlines | `dashboard-analytics.spec.ts` / `dashboard-001` | Covered | Exercises the routed dashboard tables without mocks. |
| `/analytics` | Admin | Analytics summary rendering | `dashboard-analytics.spec.ts` / `analytics-001` | Covered | Reads the live seeded backend summary. |
| `/analytics` | Admin | Export job creation | `dashboard-analytics.spec.ts` / `analytics-001` | Covered | Confirms export requests are created through the backend. |
| `/analytics` | Admin | Export Job Center download flow | `dashboard-analytics.spec.ts` / `analytics-001` | Covered | Validates browser download initiation and filename. |
| `/report-catalog/new` + `/report-catalog/edit/:id` | Admin | Create report definition | `report-catalog.spec.ts` / `catalog-001` | Covered | Saves through the real form and backend. |
| `/report-catalog/new` + `/report-catalog/edit/:id` | Admin | Persisted edit and reload | `report-catalog.spec.ts` / `catalog-001` | Covered | Reopens the saved record and validates persisted values. |
| `/report-catalog/new` + `/report-catalog/edit/:id` | Admin | Authoring tabs across basic, schedule, layout, SQL, workflow, approval, storage, and notes | `report-catalog.spec.ts` / `catalog-001` | Covered | Exercises each routed authoring section in the live editor. |
| `/report-catalog/new` + `/report-catalog/edit/:id` | Admin | Workflow task persistence in the catalog save contract | `report-catalog.spec.ts` / `catalog-001` | Covered | Reopens the workflow tab and verifies the saved step value. |
| `/report-catalog` | Admin | Deactivate and reactivate report | `report-catalog.spec.ts` / `catalog-002` | Covered | Uses the live activation API and confirmation dialogs. |
| `/report-catalog` | Admin | Start submission from catalog | `report-catalog.spec.ts` / `catalog-002` | Covered | Creates a live submission and navigates into detail. |
| `/submission-queue` | Admin | Queue filtering | `submission-queue.spec.ts` / `submission-queue-001` | Covered | Covers live filter behavior against seeded rows. |
| `/submission-queue` | Admin | CSV export | `submission-queue.spec.ts` / `submission-queue-001` | Covered | Validates download initiation and filename. |
| `/submission/:id` | Admin | Add task and update task status | `submission-workflow.spec.ts` / `submission-workflow-001` | Covered | Uses a fresh submission created during the test. |
| `/submission/:id` | Admin | Upload artifact, open artifact, and archive artifact | `submission-workflow.spec.ts` / `submission-workflow-001` | Covered | Confirms upload/archive mutations and artifact open behavior. |
| `/submission/:id` | Admin | Post comment and read activity/detail state | `submission-workflow.spec.ts` / `submission-workflow-001` | Covered | Validates comment persistence on the detail page. |
| `/submission/:id` | Manager | Submission actions for extension request and close | `submission-workflow.spec.ts` / `submission-workflow-001` | Covered | Exercises the routed submission-action form backed by `/api/submissions/{id}/actions`. |
| `/approval-inbox` + `/submission/:id` | Analyst / Manager / Compliance | Role-specific pending approvals and drill-in | `submission-workflow.spec.ts` / `submission-workflow-001` | Covered | Each actor gets its own forwarded Databricks identity headers. |
| `/submission/:id` | Analyst / Manager / Compliance | Sequential approval progression | `submission-workflow.spec.ts` / `submission-workflow-001` | Covered | Validates current-step advancement across multiple actors. |
| `/submission/:id` | Manager | Rejection workflow visibility | `submission-workflow.spec.ts` / `submission-workflow-002` | Covered | Confirms rejection state and comment persistence. |
| `/reports` | Admin | Multi-select report filters remain stable | `reports.spec.ts` / `reports-001` | Covered | Guards the regression where filters collapsed after one selection. |
| `/reports` | Admin | Backend report export initiation and download | `reports.spec.ts` / `reports-001` | Covered | Validates download initiation and filename from the routed export control. |
| `/audit-log` | Admin | Audit filtering | `audit-approval-history.spec.ts` / `audit-001` | Covered | Exercises routed query filters and result rendering. |
| `/audit-log` | Admin | Audit stats cards and summaries | `audit-approval-history.spec.ts` / `audit-001` | Covered | Confirms the routed page consumes the stats surface. |
| `/audit-log` | Admin | CSV/XLSX/PDF export buttons | `audit-approval-history.spec.ts` / `audit-001` | Covered | Validates all routed export buttons and filenames. |
| `/approval-history` | Admin | Search and filter approval history | `audit-approval-history.spec.ts` / `audit-001` | Covered | Exercises the live routed table surface. |
| `/approval-history` | Admin | Export behavior | `audit-approval-history.spec.ts` / `audit-001` | Covered | Validates download initiation and filename. |
| `/admin-config` | Admin | Dropdown value create and deactivate | `admin-config.spec.ts` / `admin-001` | Covered | Uses the live admin API and table refresh. |
| `/admin-config` | Admin | Holiday calendar entry create | `admin-config.spec.ts` / `admin-001` | Covered | Validates persisted holiday row rendering. |
| `/admin-config` | Admin | Role scope create | `admin-config.spec.ts` / `admin-001` | Covered | Validates the routed admin RBAC configuration surface. |
| `/admin-config` | Admin | Notification rule create | `admin-config.spec.ts` / `admin-001` | Covered | Confirms notification-rule persistence on the admin page. |
| `/admin-config` | Admin | SLA profile create | `admin-config.spec.ts` / `admin-001` | Covered | Validates persisted SLA profile rendering. |
| `/admin-config` | Admin | Run SLA scan | `admin-config.spec.ts` / `admin-001` | Covered | Exercises the admin-only operational scan endpoint. |
| `/admin-config` | Admin | Archive export job | `admin-config.spec.ts` / `admin-001` | Covered | Confirms the routed operations table can archive generated jobs. |
| `/admin/email-templates` | Admin | Create, edit, duplicate, set default, and delete templates | `email-templates.spec.ts` / `email-001` | Covered | Uses the routed designer and list management UI end to end. |
| `/admin/email-templates` | Admin | Preview and HTML export | `email-templates.spec.ts` / `email-001` | Covered | Validates preview modal and download initiation. |
