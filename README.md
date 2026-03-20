# RRLMS - Regulatory Reporting Lifecycle Management System

Breadcrumbs: README

## Purpose

Describe the README contract and maintenance guidance for this repository area.


A comprehensive enterprise web application for managing the end-to-end lifecycle of regulatory report submissions across multi-state Medicaid and Exchange portfolios.

## Features

### Dashboard (FR-0)
- Real-time metrics for upcoming due, overdue, and open submissions
- Workload tracking by state
- Task backlog visibility
- Visual status indicators

### Report Catalog (FR-1)
- Create and manage report definitions
- Version control and history tracking
- Report metadata governance (owners, SMEs, approval requirements, SLA profiles)
- Configurable regulatory frameworks and filing basis

### Submission Queue (FR-2)
- Generate submission instances based on date ranges
- Automated due date calculation
- Queue filtering by state and status
- Risk indicators (OVERDUE, NORMAL)
- Direct navigation to submission details

### Submission Detail (FR-3 to FR-6)
- Complete submission lifecycle view
- Workflow state management
- Task tracking and assignment
- Artifact management (SharePoint links)
- Review decision history
- Lifecycle actions:
  - Record submission
  - Extension requests and approvals
  - Create resubmission
  - Record sanctions
  - Close submission

### Reports / Analytics (FR-7)
- Operational reporting (upcoming, overdue, total open)
- Compliance tracking (on-time, late, rejections, resubmissions, sanctions)
- Risk metrics (overdue submissions/tasks, failed decisions)
- Export capabilities (CSV, XLSX, PDF)
- Export job center for tracking exports

### Audit Log
- Comprehensive audit trail of all system actions
- Filterable by entity type and actor
- Immutable event history
- Export capabilities for compliance
- Tracks all state transitions, decisions, and modifications

### Admin Config
- Holiday calendar management
- Role scopes and permissions
- Notification rules configuration
- SLA profile management
- Ops actions (seed data, reset scenarios, archive jobs)

## Technology Stack

- **Frontend**: React with TypeScript
- **Routing**: React Router (Data Mode)
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Build Tool**: Vite

## Architecture

The application follows a clean separation of concerns:

- `/src/app/pages/` - Individual page components
- `/src/app/components/` - Reusable UI components
- `/src/app/routes.tsx` - Route configuration
- `/src/styles/` - Global styles and theme
- `/backend/app/` - Python production backend
- `/backend/app/repositories/` - Persistence orchestration and row mapping
- `/backend/app/sql/queries/` - One-file-per-query SQL used by the production backend
- `/FIGMA/` - Archived prototype and Figma reference files that are not part of the runtime app

## Design System

- **Primary Color**: Dark green (#1a4d3a to #2d6b4f gradient)
- **Accent Color**: Medium green (#2d8b5f)
- **Background**: Light mint (#e8f3ee)
- **Typography**: System fonts with clear hierarchy
- **Layout**: Fixed sidebar navigation with responsive content area

## Key Workflows

### Report Definition Lifecycle
1. Create report with required metadata
2. Version control maintains history
3. Retire (not delete) for historical integrity

### Submission Lifecycle
1. Generate submission instances via calendar
2. Auto-create tasks based on workflow state
3. Route through review stages (Regulatory → Business Owner → Plan Approval)
4. Record submission to state
5. Track extensions, resubmissions, sanctions
6. Close submission

### Approval Workflow States
- ANALYST_PRODUCTION
- REGULATORY_REVIEW
- BUSINESS_OWNER_REVIEW
- PLAN_APPROVAL (conditional)
- SUBMITTED_TO_STATE
- CLOSED

## Data Model Highlights

- **Immutable Audit Trail**: All actions are logged with timestamp, actor, and reason
- **Version Control**: Report definitions maintain full history
- **Configurable Workflows**: State transitions and task templates are configurable
- **Row-Level Security**: User access scoped by role, LOB, market/state
- **Business Day Logic**: Due date calculations respect holiday calendars

## Future Enhancements

Based on the implementation plan, future versions could include:

- PostgreSQL database with row-level security
- SSO/OIDC authentication
- Automated email notifications
- Calendar event generation
- Real-time metrics and dashboards
- Advanced reporting with filters
- Workflow designer UI
- Mobile-responsive optimization

## Development Notes

The active application runtime is the React frontend plus the Python backend under `backend/app/`.

Prototype-only files have been quarantined under `FIGMA/` so they cannot be called by the live app.

The archived Node/SQLite prototype backend now lives under `FIGMA/server/` and is reference-only.

The current migration roadmap is documented in `PROTOTYPE_TO_FULL_APP_CONVERSION_PLAN.md`.

For backend data access:
- inserts, updates, and selects are stored under `backend/app/sql/queries/`
- each query has its own `.sql` file
- repository code loads those files instead of embedding operational SQL inline

For Databricks deployment:
- `app.yaml` uses the Python backend entrypoint directly
- `databricks.yml` defines the Databricks bundle and target metadata for the repo
- `resources/rrlms.app.yml` defines the deployable Databricks app resource that points at this repo
- `requirements.txt` declares the backend Python packages
- `package.json` remains for frontend install/build only
- Databricks tables must be provisioned manually from `backend/app/sql/ddl/create_all_tables.sql`
- Databricks app startup is read-only and must not bootstrap schema, seed data, or backfills implicitly

## Databricks Repo Setup

This repo is now structured as a Databricks bundle project for the Databricks VS Code extension and the Databricks CLI.

Tracked Databricks project files:

- `databricks.yml` for bundle metadata, target definitions, and sync exclusions
- `resources/rrlms.app.yml` for the Databricks app resource definition
- `app.yaml` for the app runtime command and app environment variables

Local-only Databricks files:

- `.databricks/databricks.env` is created by the Databricks VS Code extension when you sign in to a workspace for this repo
- `bundle_config_schema.json` can be generated locally with `databricks bundle schema > bundle_config_schema.json` if you want YAML schema validation in the editor

Recommended first-time setup:

1. Use the Databricks VS Code extension to sign in to the target workspace for this repo.
2. Set the `workspace.host` value for the `dev` and `prod` targets in `databricks.yml`.
3. Run `databricks bundle validate`.
4. Run `databricks bundle deploy` to create or update the Databricks app resource.
5. Run `databricks apps deploy rrlms --source-code-path /Workspace/...` or deploy the app from the Databricks Apps UI.

## Local Development

The Vite dev server proxies `/api/*` requests to `http://localhost:3001`.

That means local UI development requires the Python API to be running as well.

Recommended startup options:

1. Run `npm run local:test` on Windows to open both the backend and frontend shells with the expected local environment.
2. Or start them separately:
   - frontend: `npm run dev`
   - bootstrap: `npm run ops:bootstrap`
   - backend: `python -m backend.app.main`

Quick checks:

- frontend: `http://localhost:5173`
- API health: `http://localhost:3001/api/health`

If Vite logs `http proxy error` with `ECONNREFUSED`, the API process is not listening on port `3001`. Check the backend terminal first.

## End-to-End Testing

Playwright E2E runs against the built frontend served by the Python backend, not the Vite dev proxy.

Local prerequisites:

- install frontend dependencies with `npm install`
- install backend dependencies from `requirements.txt`
- install the Chromium test browser once with `npx playwright install chromium`

Run the full suite with:

- `npm run test:e2e`

Useful variants:

- `npm run test:e2e:headed`
- `npm run test:e2e:debug`
- `npm run test:e2e:report`

The E2E runtime starts a disposable local stack with these defaults:

- builds the frontend once and serves `dist/` through `backend/app/main.py`
- creates a fresh temporary SQLite database for the run
- listens on `http://127.0.0.1:3101` by default so it does not collide with the normal dev API on `3001`
- runs `python scripts/bootstrap_runtime.py` before backend startup
- enables development seed data with `RRLMS_ENABLE_DEV_SEED=true`
- switches actors through forwarded Databricks-style headers for `admin`, `manager`, `analyst`, `reviewer`, and `compliance`
- avoids the Windows-only `start-local-testing.bat`

Artifacts:

- HTML report: `playwright-report/`
- failure traces, screenshots, and videos: `test-results/`

Coverage and current gaps are tracked in [docs/testing/playwright-coverage-matrix.md](/e:/RRLMS/docs/testing/playwright-coverage-matrix.md).

## Implementation Plan Reference

This application implements the screens and workflows defined in the RRLMS Implementation Plan, covering:
- FR-1: Report Master Data
- FR-2: Submission Scheduling
- FR-3: Workflow/Tasks
- FR-4: Review/Approval
- FR-5: Submission Tracking
- FR-6: Documents/Artifacts
- FR-7: Reporting/Analytics
- DA-1: Audit Log
- ADM-1: Admin Configuration
