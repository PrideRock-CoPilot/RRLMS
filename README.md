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
- Typed filing governance records for attestations, regulator events, evidence links, and corrective actions
- Lifecycle actions:
  - Record submission
  - Extension requests and approvals
  - Create resubmission
  - Record sanctions
  - Close submission

### Requests
- Structured intake for ad hoc questions and ad hoc report requests
- Structured intake for new report requests and report change requests
- Manual-but-typed inbound and outbound correspondence capture
- Business IDs, due dates, ownership, and status progression kept separate from recurring submission records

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
- Startup now performs a read-only runtime readiness check; when the database connection or required `RRLMS_` tables are unavailable, `/api/health` returns `503` and the frontend shows a dedicated startup error page instead of loading the main shell

## Databricks Repo Setup

This repo is now structured as a Databricks bundle project for the Databricks VS Code extension and the Databricks CLI.

Tracked Databricks project files:

- `databricks.yml` for bundle metadata, target definitions, and sync exclusions
- `resources/rrlms.app.yml` for the Databricks app resource definition
- `app.yaml` for the app runtime command and app environment variables

Local-only Databricks files:

- `.databricks/databricks.env` is created by the Databricks VS Code extension when you sign in to a workspace for this repo
- `bundle_config_schema.json` can be generated locally with `databricks bundle schema > bundle_config_schema.json` if you want YAML schema validation in the editor

The repo bundle targets are now preconfigured for the current workspace:

- `https://dbc-e26a2f07-7a87.cloud.databricks.com`

Recommended first-time setup:

1. Install Databricks CLI `0.229.0` or newer.
2. Log in to the workspace:
   - `databricks auth login --host https://dbc-e26a2f07-7a87.cloud.databricks.com --profile dev`
3. Validate the bundle:
   - `npm run databricks:bundle:validate`
4. Create or update the Databricks app resource:
   - `npm run databricks:bundle:deploy`
5. Sync the repo into your user workspace folder:
   - `npm run databricks:sync:watch`
   - default destination: `/Workspace/Users/<your-email>/regreport`
6. Deploy the Databricks app from that synced workspace folder:
   - `npm run databricks:deploy:app`
7. Run the local Databricks app proxy when you want Databricks-style headers and app wiring locally:
   - `npm run databricks:run-local`
8. If the workspace schema has not been provisioned yet, run:
   - `npm run databricks:bootstrap:schema`
   - the bootstrap command now reads `RRLMS_CATALOG` and `RRLMS_SCHEMA` from `app.yaml`, so it provisions the same catalog and schema the deployed app will validate at startup
9. If you want the standard dummy dataset for full app testing in Databricks, run:
   - `npm run databricks:seed:dummy`
   - this is seed-only and refuses to create tables; run it only after the schema bootstrap has completed
   - it uses your CLI login token and grants the local dev admin role to your current Databricks user email for testing
10. If you want large-list rendering data for pagination, scrolling, and dense queue review, run:
   - `npm run databricks:seed:ui-volume`
   - this is operator-only, seed-only, and separate from the standard dummy dataset
   - it seeds at least `100` rows across the major list surfaces plus one deep report, submission, and request detail record with `100` related child rows each
   - for step-by-step Databricks execution, open the synced notebook at `/Workspace/Users/<your-email>/regreport/databricks/notebooks/ui_volume_seed` and run the table cells directly inside Databricks instead of using the CLI wrapper

Repo-owned Databricks helper commands:

- `npm run databricks:bundle:deploy`
- `npm run databricks:bundle:validate`
- `npm run databricks:bootstrap:schema`
- `npm run databricks:seed:dummy`
- `npm run databricks:seed:ui-volume`
- `npm run databricks:sync`
- `npm run databricks:sync:watch`
- `npm run databricks:deploy:app`
- `npm run databricks:run-local`
- `npm run databricks:check`

`npm run databricks:check` verifies workspace authentication and, when Databricks SQL env values are present, also verifies SQL connectivity using the same credential wiring the backend uses.

The Databricks app runtime now includes low-overhead threshold logging for slow paths:

- `RRLMS_SLOW_REQUEST_THRESHOLD_MS` logs only requests slower than the configured threshold
- `RRLMS_SLOW_SQL_THRESHOLD_MS` logs only SQL operations slower than the configured threshold
- `RRLMS_SLOW_SQL_GATEWAY_WAIT_THRESHOLD_MS` logs only SQL lease waits slower than the configured threshold

Those settings are intended to stay on in Databricks because they do not emit per-request debug noise. Use them with the admin-only `GET /api/config/runtime-metrics` endpoint when diagnosing route latency, SQL waits, or connection saturation.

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
- a `503` from `/api/health` now means startup validation found a missing database connection or incomplete schema

If Vite logs `http proxy error` with `ECONNREFUSED`, the API process is not listening on port `3001`. Check the backend terminal first.

When you need Databricks-authenticated local testing instead of the normal SQLite-backed flow, use the Databricks app proxy:

- `npm run databricks:run-local`

That path serves the built frontend through the Python backend defined in `app.yaml` and runs behind the local Databricks app proxy instead of the plain Vite proxy.

## Repo Verification

Use the standard repo-health command when you want the same checks locally that CI runs on pull requests.

Recommended local command with the repo virtual environment:

- `.venv\Scripts\python.exe scripts/run_repo_verification.py`

Convenience npm scripts:

- `npm run verify:repo`
- `npm run verify:full`
- `npm run test:backend`
- `npm run audit:repo-files`
- `npm run ops:background-automation`
- `npm run ops:backfill:external-events`
- `npm run ops:generate:ui-volume-notebook`
- `npm run ops:seed:ui-volume`

The full repo verification sequence runs:

- `npm run build`
- `python scripts/repo_file_audit.py`
- `python -m compileall backend/app backend/tests scripts`
- `python -m unittest discover backend/tests -v`

`npm run verify:full` runs the same sequence and then executes the routed submission workflow smoke spec through Playwright.

Use `npm run test:e2e` when you want the entire Playwright matrix instead of the standard smoke path.

## Unattended Automation

Reminder emails, escalations, overdue scans, and queued notification delivery must not depend on an active browser session.

Use the repo-owned background automation runner for unattended work:

- `python scripts/run_background_automation.py`
- `npm run ops:background-automation`

What it does in one pass:

- runs the SLA scan
- runs ad hoc and report change due-date scans
- runs submission governance scans for overdue attestations and corrective actions
- runs approval reminder and escalation automation
- delivers queued notification events

For Azure Databricks production and test workspaces, schedule this script through a Databricks Job on a short cadence such as every 5 minutes. That is the supported way to keep reminder emails and follow-up workflow moving when no users are actively using the UI.

When you need historical continuity after enabling typed external filing events, use the explicit one-time backfill command:

- `python scripts/backfill_submission_external_events.py`
- `npm run ops:backfill:external-events`

Run it in dry-run mode first. Add `-- --apply` to the npm command or `--apply` to the Python command only when you are ready to persist the backfilled external-event records.

When you want local or Databricks list-density data without mixing it into app startup, use the explicit UI-volume seed:

- `python scripts/seed_ui_volume_runtime.py`
- `npm run ops:seed:ui-volume`
- `npm run databricks:seed:ui-volume`
- `npm run ops:generate:ui-volume-notebook`

This seed is intentionally separate from the standard dummy dataset. It exists to stress-test long lists, dense queues, and deep related-record panels with deterministic records that engineers can refresh safely.

For Databricks-first operations, the repo also ships a notebook at [ui_volume_seed.ipynb](/e:/RRLMS/databricks/notebooks/ui_volume_seed.ipynb). After `databricks sync`, open that notebook in the workspace, set the widgets for `repo_root`, `catalog`, `schema`, and counts, then run the table cells individually. The notebook uses the shared repo seed builders but writes inside Databricks so operators can rerun one table at a time.

GitHub Actions runs the repo-health path in `.github/workflows/repo-health.yml`, while Playwright end-to-end coverage remains in `.github/workflows/playwright-e2e.yml`.

## Capacity Testing

Correctness checks still use SQLite and a single local backend instance. Capacity certification is a separate Databricks-backed program with app-identity SQL access, capped SQL leases, request-scoped SQL reuse, and API-first load.

Perf preparation:

- set `RRLMS_DATA_BACKEND=databricks`
- set `RRLMS_SQL_AUTH_MODE=app`
- set `RRLMS_NOTIFICATION_SINK=disabled`
- run `python scripts/bootstrap_perf_runtime.py` or `npm run ops:bootstrap:perf`

Load tooling:

- install `k6` separately from npm; it is an external load binary, not a frontend package
- set `RRLMS_BASE_URL` for the target environment if it is not `http://127.0.0.1:3001`
- use:
  - `npm run load:smoke`
  - `npm run load:step`
  - `npm run load:soak`
  - `npm run load:spike`

The k6 personas are weighted toward the current live API flows:

- `70%` analyst browse: dashboard -> submissions -> submission detail
- `20%` approval review: pending approvals -> detail -> reminder action
- `10%` manager/admin reporting: analytics -> export create/read -> config reads

Capacity acceptance for the Databricks perf environment targets:

- `p95 < 1.5s` and `p99 < 3s` for dashboard, submissions, detail, and pending approvals
- `5xx < 0.5%`
- `0` SQL acquire timeouts during steady-state and soak runs
- active SQL leases per app instance never above `32`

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
