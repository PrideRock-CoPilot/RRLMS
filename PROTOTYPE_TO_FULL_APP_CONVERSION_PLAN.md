# Prototype-to-Full-App Conversion Plan

Breadcrumbs: PROTOTYPE TO FULL APP CONVERSION PLAN

## Purpose

Describe the PROTOTYPE TO FULL APP CONVERSION PLAN contract and maintenance guidance for this repository area.


Last updated: 2026-03-18

## Summary

Verified baseline:

- `npm run build` passes, with a single large frontend bundle warning.
- `python -m compileall backend/app` passes.
- No frontend or backend automated test harness is currently present in the repo.

The remaining prototype blockers are structural, not cosmetic. The highest-risk gaps are:

- the legacy Node backend remained runnable until it was archived under `FIGMA/server/`
- `backend/app/lib/auth.py` still maps all requests to the environment default role instead of resolving Databricks identity into app scopes
- `backend/app/repositories/submissions.py` still hardcodes due-date offsets, risk rules, and starter tasks instead of driving them from SLA profiles, holidays, and workflow configuration
- `backend/app/api/router.py` and `backend/app/services/rrlms_service.py` still use largely untyped dict payloads and a mostly pass-through service layer
- key frontend pages such as `Analytics.tsx`, `Reports.tsx`, and `ReportCatalogForm.tsx` still contain prototype-grade assumptions, client-side export logic, and fallback configuration values

Target outcome:

Keep the current UX recognizable, but move business behavior, exports, notifications, and authorization into explicit backend modules that run correctly in Azure Databricks.

## Delivery Order

### Phase 1: Runtime Retirement And Backend Foundations

- Retire the prototype runtime completely and keep `backend/app/` as the only supported backend entrypoint.
- Replace generic request handling with typed request and response schemas for mutating endpoints.
- Implement real Databricks-backed authorization and role-to-scope mapping.
- Keep route paths stable where possible so the frontend can migrate incrementally.

### Phase 2: Workflow And Submission Engine

- Replace hardcoded submission timelines with a workflow engine driven by frequency, SLA profile, workflow timeline, and holiday calendars.
- Generate tasks and approval steps from report configuration instead of fixed starter records.
- Add explicit state-transition rules for rejection, resubmission, extension, sanction, and close behavior with audit coverage.

### Phase 3: Backend-Owned Analytics, Exports, And Notifications

- Move reporting, export generation, compliance metrics, and notification delivery into backend modules.
- Add export job initiation, status, and download endpoints backed by `RRLMS_EXPORT_JOBS`.
- Add notification event creation, delivery dispatch, retry state, and admin-visible delivery status.

### Phase 4: Frontend Productionization

- Break large pages into route-level modules, feature hooks, and explicit API mappers.
- Remove hardcoded auth text and fallback configuration values.
- Centralize shared domain constants and types.
- Add route-level code splitting to reduce the current large bundle.

### Phase 5: Verification And Databricks Smoke Coverage

- Add backend and frontend automated tests for the critical flows listed below.
- Keep `npm run build` and `python -m compileall backend/app` as baseline checks.
- Add Databricks-targeted smoke coverage for forwarded headers and both app-auth and user-auth execution paths.

## Key Changes

### 1. Retire The Prototype Runtime Completely

- Archive `server/` as historical prototype-only code under `FIGMA/server/`.
- Remove documentation or tooling that implies the Node backend is a supported runtime path.
- Keep `backend/app/` as the only active backend entrypoint for local and deployed use.

### 2. Replace Generic Request Handling With Typed Backend Contracts

- Add schema modules for every mutating endpoint.
- Move field validation out of `_require_fields` and into schema validation plus service-level rule checks.
- Define stable request and response contracts for catalog, submissions, admin config, analytics, audit, and email template operations.

### 3. Split The Current Service Facade Into Domain Services

- Introduce focused service modules for catalog, submissions and workflow, admin config, analytics and exports, and notifications.
- Keep repositories focused on persistence orchestration and row mapping.
- Move workflow, state, date, and audit rule logic out of route handlers and repository mixins.

### 4. Implement Real Databricks-Backed Authorization

- Resolve actor identity from forwarded Databricks headers and access tokens.
- Map Databricks principals to app scopes through `RRLMS_ROLE_SCOPES` or managed configuration.
- Distinguish app authorization from user authorization in code and payloads.
- Enforce scope checks on admin, approval, and export actions.

### 5. Replace Hardcoded Submission Logic With A Workflow Engine

- Compute dates from frequency, SLA profile, workflow timeline, and holiday calendars.
- Create tasks and approval steps from report definition configuration.
- Add explicit rule handling for rejection, resubmission, extension, sanction, and close behavior.
- Ensure every significant lifecycle transition emits auditable records.

### 6. Finish Reporting And Export Behavior On The Backend

- Add export job create, status, and download endpoints.
- Back report and compliance metrics with backend-generated data instead of client-side reconstruction.
- Keep auditable export state in `RRLMS_EXPORT_JOBS`.

### 7. Implement Notification Delivery As A First-Class Backend Capability

- Use notification rules plus email templates to create events from workflow changes.
- Add a dispatcher or background execution path for delivery attempts and delivery status.
- Surface notification status in admin workflows.

### 8. Productionize The Frontend Around The Existing UX

- Preserve the current screens and navigation model.
- Move feature-specific orchestration into dedicated hooks and modules.
- Centralize shared domain constants and typed mappings.
- Keep visible behavior stable unless a documented defect requires change.

### 9. Tighten Databricks Operational Behavior

- Keep SQLite development-only.
- Keep all `RRLMS_` object names centralized.
- Avoid production startup mutation beyond safe, idempotent bootstrap.
- Keep `AZURE_DATABRICKS_ENVIRONMENT.md` current with auth, resource, and runtime assumptions.

## Public APIs And Interface Rules

- Preserve the current `/api/catalog`, `/api/submissions`, `/api/config`, `/api/audit`, `/api/approval-history`, `/api/analytics`, and `/api/email-templates` routes unless a contract break is unavoidable.
- Add typed request and response schemas for every existing route.
- Add explicit frontend mapping for snake_case to camelCase boundaries.
- Add export job endpoints for create, status, and download.
- Expose consistent auth context in API responses where the UI currently hardcodes actor data.
- Introduce shared backend domain constants for workflow states, task statuses, role names, notification triggers, and frequency values.

## Test And Verification Plan

### Backend Coverage

- Schema validation for mutating endpoints
- Databricks auth role mapping and scope enforcement
- Report save and load behavior
- Submission creation and workflow-task generation
- Due-date, SLA, and holiday calculations
- Approval transitions and rejection loops
- Deactivation behavior and audit writes
- Export job lifecycle
- Notification dispatch and delivery status

### Frontend Coverage

- Page-level API mapping and error handling
- Catalog create and edit flows
- Submission creation and approval flows
- Admin config creation flows
- Email template management
- Report and export initiation flows

### Baseline Checks

- `npm run build`
- `python -m compileall backend/app`
- Databricks smoke tests for forwarded headers, app-auth mode, and user-auth mode against the deployed app
- Verification that no runtime code imports from `FIGMA/` or `FIGMA/server/`
- Verification that no production startup path performs destructive mutation
- Verification that all application-owned tables and views keep the `RRLMS_` prefix

## Assumptions

- This plan is optimized for full feature completion, not only migration cleanup.
- The current screens and navigation remain recognizable; the work changes implementation depth and operational correctness more than visible product shape.
- Delivery should be phased in the order above, with prototype runtime retirement plus typed and authenticated backend foundations completed before export and notification completion.
- SQLite remains local bootstrap only; production persistence and authorization behavior are Databricks-native.