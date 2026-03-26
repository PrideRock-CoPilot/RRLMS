# RRLMS Testing Guide

> Standalone testing reference. Run any suite from the `testing/` folder scripts or from the root `npm run` commands below.

---

## Quick-Start

```sh
# Run everything (backend → unit → e2e), with a final summary
node testing/run.mjs

# Run one layer at a time
node testing/run-backend.mjs
node testing/run-unit.mjs
node testing/run-e2e.mjs

# Or use the root npm aliases
npm run test:backend
npm run test:unit
npm run test:e2e
npm run test:e2e:production-readiness

# Build certification evidence packs
npm run certify:local
npm run certify:hosted
```

---

## Test Suites at a Glance

| Suite | Runner | Framework | Approx. time | What it covers |
|-------|--------|-----------|--------------|----------------|
| Backend unit | `run-backend.mjs` | Python `unittest` | ~5 s | Services, repositories, domain logic |
| Frontend unit | `run-unit.mjs` | Vitest + jsdom | ~2 s | Pure functions, mappers, display helpers |
| Frontend unit (node) | `run-unit.mjs` | Node test runner | ~3 s | Help-guide manifests, transcript utils |
| E2E | `run-e2e.mjs` | Playwright / Chromium | ~5 min | All 40 routed user-facing functions |
| E2E (production readiness) | `npm run test:e2e:production-readiness` | Playwright / Chromium | ~6-8 min | Every primary screen, standalone demo route, Requests intake, and report-to-submission creation |
| Load (smoke) | `npm run load:smoke` | k6 | ~1 min | Baseline throughput and latency |
| Certification (local) | `npm run certify:local` | Node orchestrator | manual | policy + workflow + performance evidence pack |
| Certification (hosted) | `npm run certify:hosted` | Node orchestrator | manual | Databricks-auth workflow and deployment evidence pack |

---

## Certification Packs

### Local certification

Run `npm run certify:local`.

This writes a timestamped pack under `output/security-certification/local/` with:

- threat model and ownership artifacts
- backend policy regression logs
- shared security-runner reports
- workflow Playwright screenshots and reports
- k6 smoke output when `k6` is available

### Hosted certification

Run `npm run certify:hosted`.

This writes a timestamped pack under `output/security-certification/hosted/` with:

- real Databricks sign-in workflow evidence
- hosted screenshots and Playwright reports
- optional slow-log summaries when `RRLMS_DATABRICKS_LOG_FILE` is set

These packs produce technical evidence only. Manual access reviews, retention controls, and incident-response records still live outside the automated suite.

---

## Suite Details

### 1 — Backend Unit (`backend/tests/`)

**Run:** `node testing/run-backend.mjs`
**Framework:** Python `unittest` (discovered with `-v` flag)
**Database:** no database required — all external calls are mocked

#### What is tested

| File | What it covers |
|------|----------------|
| `test_approval_runtime_commands.py` | apply action, delegate, escalate, reassign, remind — state transitions and notification triggers |
| `test_approval_runtime_mutations.py` | DB write paths for approval assignments and groups |
| `test_approval_runtime_resolution.py` | Group resolution logic — when a group becomes approved/denied/pending |
| `test_approval_runtime_backfill_helpers.py` | Helpers used during historical data back-fill |
| `test_authorization_access.py` | `can_access_submission`, `can_access_submission_approval`, action-mode detection |
| `test_authorization_performance.py` | Bulk authorization call timing — catches O(n) regressions |
| `test_access_control_service.py` | Role-scope permission matrix |
| `test_auth_identity.py` | Actor-context parsing from forwarded request headers |
| `test_review_links_authz.py` | Review-link token validation and access gating |
| `test_submission_service_start.py` | Submission creation — field defaults, validation |
| `test_submission_service_reads.py` | Submission list / detail query paths |
| `test_submission_service_packages.py` | Artifact upload / archive / download packages |
| `test_submission_service_governance.py` | Governance action handling (attestations, corrective actions) |
| `test_submission_service_sla.py` | SLA deadline calculation, business-hour math, holiday exclusions |
| `test_submission_mutations.py` | Low-level submission DB write contracts |
| `test_submission_enrichment.py` | Derived state: alert counts, pending approval items, runtime status |
| `test_submission_timeline_business_hours.py` | Business-hour elapsed-time calculations for timeline entries |
| `test_admin_service.py` | Admin CRUD: dropdowns, holidays, roles, SLA profiles, notifications |
| `test_analytics_service.py` | Analytics aggregation queries and export payloads |
| `test_analytics_helpers.py` | Pure analytics helper functions |
| `test_request_service.py` | Access-request lifecycle |
| `test_runtime_bootstrap.py` | Schema initialisation and table creation |
| `test_repository_table_presence.py` | Verifies every expected table exists in the schema |
| `test_database_client_runtime.py` | Connection pooling, retry, timeout handling |
| `test_databricks_sql_gateway.py` | Databricks SQL execution contract and error handling |
| `test_databricks_runtime_config.py` | Runtime config loading from Databricks secrets |
| `test_runtime_metrics_api.py` | `/api/runtime/metrics` response shape |
| `test_config_cache.py` | In-process config cache invalidation logic |
| `test_batched_audit_writer.py` | Batch audit event buffering and flush |
| `test_frontend_static_serving.py` | Static file handler serves `index.html` for SPA routes |
| `test_dev_seed_ui_volume_payloads.py` | Dev seed payload construction |
| `test_showcase_demo_seed.py` | Showcase demo seed data integrity |
| `test_access_review_demo_seed.py` | Access-review demo seed data integrity |
| `test_help_demo_audio_scripts.py` | Help-demo audio script structure |
| `test_security_remediation.py` | Known security-remediation contracts |
| `test_repo_file_audit_support.py` | Repo audit support utilities |
| `test_repo_file_audit_architecture.py` | Architecture rule enforcement (import patterns, module boundaries) |

#### Reading the output

```
test_can_access_submission_as_owner (test_authorization_access.TestAuthorizationAccess) ... ok
test_can_access_submission_as_reviewer (test_authorization_access.TestAuthorizationAccess) ... ok
...
Ran 312 tests in 4.821s
OK
```

A final `OK` means all tests passed. `FAILED (failures=N, errors=M)` shows the count and each failing test name with its traceback.

---

### 2 — Frontend Unit (`tests/unit/`)

**Run:** `node testing/run-unit.mjs`
**Framework:** Vitest (`.test.ts` / `.test.tsx`) + Node test runner (`.test.mjs`)
**Environment:** jsdom (DOM simulation, no real browser)

#### What is tested

| File | Source under test | What it covers |
|------|-------------------|----------------|
| `valueCoercion.test.ts` | `src/app/lib/rrlms-models/valueCoercion.ts` | `asString`, `asNumber`, `asBoolean`, `asRecord`, `asRecordArray`, `asStringArray`, `asSlaStatus` — type guards, null/undefined fallbacks |
| `display.test.ts` | `src/app/lib/rrlms-models/display.ts` | Workflow state labels, reporting-period display strings |
| `approvalRuntimeDisplay.test.ts` | `src/app/lib/approvalRuntimeDisplay.ts` | Badge generation for assignment/group statuses, SLA status computation (NORMAL / AT_RISK / OVERDUE), due-date badge with fake-timer testing |
| `submissionSla.test.ts` | `src/app/lib/submissionSla.ts` | SLA status priority ordering, badge CSS class resolution |
| `dashboardMappers.test.ts` | `src/app/lib/rrlms-models/` mappers | API response → typed `DashboardSummary` model |
| `submissionQueueMappers.test.ts` | `src/app/lib/rrlms-models/submissionQueueMappers.ts` | API row → `SubmissionQueueRow` with status, actor, SLA fields |
| `startupSession.test.ts` | `src/app/lib/activitySession.ts` | Session initialisation state |
| `help-guide.manifests.test.mjs` | Help-guide manifest files | Manifest schema, required keys, no broken references |
| `training-mode.test.mjs` | Training-mode module | Training state transitions |
| `page-walkthrough-launchers.test.mjs` | Page-walkthrough launcher registry | All launchers resolve to valid manifest keys |
| `demoStudioTranscriptUtils.test.mjs` | `src/app/lib/demoStudioTranscriptUtils.ts` | Transcript parsing, timestamp alignment, gap detection |

#### Reading the output (Vitest)

```
 ✓ tests/unit/valueCoercion.test.ts (24 tests) 12ms
 ✓ tests/unit/approvalRuntimeDisplay.test.ts (18 tests) 8ms
 ✓ tests/unit/display.test.ts (11 tests) 5ms
 ...

 Test Files  8 passed (8)
 Tests       97 passed (97)
 Duration    1.82s
```

A green `✓` per file means all tests in that file passed.
Red `✗` lines identify the specific failing `describe` / `it` path and the diff.

---

### 3 — E2E Tests (`tests/e2e/`)

**Run:** `node testing/run-e2e.mjs`
**Framework:** Playwright (Chromium only, serial, 1440×1080)
**Stack:** full build → SQLite temp DB → Python backend → Vite-built frontend
**Auth:** header-spoofed role identities (admin, manager, analyst, reviewer, compliance, anonymous)

Additive full-coverage pass:

- Run `npm run test:e2e:production-readiness` when you need a route-complete operator pass without changing the existing regression suite.
- This pass covers every primary shell page, the standalone demo and studio surfaces, the Requests intake workflows, and the create-report/start-submission path in one dedicated spec file.

#### Coverage matrix — 40 routed functions, 0 gaps

| Spec file | Test ID | Route | Actor | What it validates |
|-----------|---------|-------|-------|-------------------|
| `shell-navigation.spec.ts` | `shell-nav-001` | Shell / `*` | Admin | Sidebar collapse/expand, all primary + admin routes, 404 fallback, alias redirect |
| `dashboard-analytics.spec.ts` | `dashboard-001` | `/` | Manager | Live auth banner, summary metrics, pending approvals table, upcoming deadlines |
| `dashboard-analytics.spec.ts` | `analytics-001` | `/analytics` | Admin | Analytics summary rendering, export job creation, Job Center download |
| `report-catalog.spec.ts` | `catalog-001` | `/report-catalog/new` | Admin | Create report, all authoring tabs (basic, schedule, layout, SQL, workflow, approval, storage, notes), persist + reload |
| `report-catalog.spec.ts` | `catalog-002` | `/report-catalog` | Admin | Deactivate/reactivate report, start submission from catalog |
| `submission-queue.spec.ts` | `submission-queue-001` | `/submission-queue` | Admin | Queue filtering, CSV export + filename |
| `submission-workflow.spec.ts` | `submission-workflow-001` | `/submission/:id` | Admin / Manager / Analyst / Compliance | Add task, upload/open/archive artifact, post comment, role-specific inbox, sequential approval progression |
| `submission-workflow.spec.ts` | `submission-workflow-002` | `/submission/:id` | Manager | Rejection workflow, state visibility, comment persistence |
| `reports.spec.ts` | `reports-001` | `/reports` | Admin | Multi-select filter stability, backend report export + download |
| `audit-approval-history.spec.ts` | `audit-001` | `/audit-log` `/approval-history` | Admin | Audit filtering, stats cards, CSV/XLSX/PDF exports, approval history search + export |
| `admin-config.spec.ts` | `admin-001` | `/admin-config` | Admin | Dropdown CRUD, holiday calendar, role scope, notification rule, SLA profile, SLA scan, archive export job |
| `email-templates.spec.ts` | `email-001` | `/admin/email-templates` | Admin | Create / edit / duplicate / set-default / delete templates, preview modal, HTML export |
| `help-center.spec.ts` | *(smoke)* | `/help-center` | Admin | Help center renders, article navigation |
| `help-demo-fullscreen.spec.ts` | *(smoke)* | `/help-demo/*` | Admin | Fullscreen demo loads, playback controls |
| `help-demo-presentation.spec.ts` | *(smoke)* | `/help-demo/*` | Admin | Presentation mode, standalone video studio scene |
| `page-walkthrough-launcher.spec.ts` | *(smoke)* | All pages | Admin | Per-page walkthrough launcher opens correct guide |

#### Artifacts on failure

Playwright writes these to `output/playwright/` on test failure:

- **Screenshots** — full-page PNG at the point of failure
- **Traces** — `.zip` files openable with `npx playwright show-trace <file>`
- **Videos** — screen recordings of the failing test

View the HTML report after any run:

```sh
npm run test:e2e:report
# or
npx playwright show-report
```

#### Headed / debug mode

```sh
# Watch the browser in real time
npm run test:e2e:headed

# Pause on each action with Playwright Inspector
npm run test:e2e:debug
```

---

### 4 — Load Tests (`tests/load/`)

**Framework:** [k6](https://k6.io) (must be installed separately — `choco install k6` or `brew install k6`)
**Target:** a running RRLMS backend (set `BASE_URL` env var if not `http://localhost:3001`)

| Script | Command | Shape | Duration |
|--------|---------|-------|----------|
| Smoke | `npm run load:smoke` | 1 VU, light traffic | ~1 min |
| Step | `npm run load:step` | Gradual ramp 1→50 VUs | ~10 min |
| Soak | `npm run load:soak` | Sustained 20 VUs | ~30 min |
| Spike | `npm run load:spike` | Sudden burst to 200 VUs | ~5 min |

The shared scenario mix (`tests/load/rrlms_shared.js`) weights:
- 70 % — Analyst browsing (queue, submission detail)
- 20 % — Approval review (inbox, approve/deny)
- 10 % — Reporting (analytics, exports)

Performance thresholds are defined per route inside `rrlms_shared.js`. k6 exits non-zero if any threshold is breached.

---

## Auth Model in Tests

| Context | How identity is set |
|---------|---------------------|
| Backend unit tests | Mocked `ActorContext` passed directly to service functions |
| Frontend unit tests | No auth — pure function testing only |
| E2E tests | HTTP headers spoofed per actor role (admin, manager, analyst-1, analyst-2, reviewer, compliance, anonymous) |
| Databricks E2E | Real Databricks OAuth — headed browser, manual sign-in |
| Load tests | Forwarded-header spoofing matching E2E pattern |

---

## Writing New Tests

### New backend service logic → Python unittest

```python
# backend/tests/test_my_service.py
import unittest
from unittest.mock import MagicMock

class TestMyService(unittest.TestCase):
    def setUp(self):
        self.repo = MagicMock()
        self.service = MyService(repo=self.repo)

    def test_something(self):
        self.repo.get_thing.return_value = {"id": "abc"}
        result = self.service.do_something("abc")
        self.assertEqual(result["id"], "abc")
```

### New frontend pure function → Vitest

```ts
// tests/unit/myModule.test.ts
import { describe, expect, it } from 'vitest';
import { myFunction } from '@/app/lib/myModule';

describe('myFunction', () => {
  it('returns expected value', () => {
    expect(myFunction('input')).toBe('expected');
  });
});
```

### New user-facing feature → Playwright E2E

```ts
// tests/e2e/my-feature.spec.ts
import { test, expect } from '@playwright/test';
import { createActorPage } from './fixtures/actors';
import { gotoRoute, waitForSplash } from './support/app';

test('my-feature-001: user can do the thing', async ({ browser }) => {
  const page = await createActorPage(browser, 'admin');
  await gotoRoute(page, '/my-route');
  await waitForSplash(page);
  await expect(page.getByTestId('my-element')).toBeVisible();
});
```

---

## Environment Variables

| Variable | Used by | Purpose |
|----------|---------|---------|
| `RRLMS_LOCAL_DEV_USER_EMAIL` | Backend (local dev) | Fake identity email |
| `RRLMS_LOCAL_DEV_USER_NAME` | Backend (local dev) | Fake identity display name |
| `RRLMS_API_PROXY_TARGET` | Vite dev server | API proxy target (default `http://localhost:3001`) |
| `RRLMS_E2E_BASE_URL` | Playwright Databricks config | Deployed app URL for hosted E2E |
| `RRLMS_E2E_PAUSE_ON_COMPLETE` | Playwright Databricks config | Set `true` to leave browser open after run |
| `BASE_URL` | k6 load tests | Load test target (default `http://localhost:3001`) |

---

## Folder Map

```
testing/
  README.md               ← this file
  run.mjs                 ← runs all suites in sequence, prints summary
  run-backend.mjs         ← backend Python unittest only
  run-unit.mjs            ← frontend Vitest + Node unit tests only
  run-e2e.mjs             ← Playwright E2E only (builds first)

backend/tests/            ← 37 Python unittest files
tests/unit/               ← 13 Vitest / Node test files
tests/e2e/                ← 15 Playwright spec files
tests/load/               ← 5 k6 load test scripts
docs/testing/             ← coverage matrix, workflow notes
```
