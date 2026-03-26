# Testing Workflow

## Quick Reference

| Layer | Command | Framework | Speed |
|-------|---------|-----------|-------|
| Frontend unit | `npm run test:unit` | Vitest + jsdom | ~1s |
| Frontend unit (watch) | `npm run test:unit:watch` | Vitest | instant |
| Help-guide unit | `npm run test:unit:help-guide` | Node test runner | ~2s |
| Transcript unit | `npm run test:unit:demo-studio-transcript-utils` | Node test runner | ~2s |
| Backend unit | `npm run test:backend` | Python unittest | ~5s |
| E2E | `npm run test:e2e` | Playwright | ~5min |
| E2E (production readiness) | `npm run test:e2e:production-readiness` | Playwright | ~6-8min |
| E2E (headed) | `npm run test:e2e:headed` | Playwright | ~5min |
| E2E (Databricks hosted) | `npm run test:e2e:databricks` | Playwright | user-driven |
| Load (smoke) | `npm run load:smoke` | k6 | ~1min |
| Certification (local) | `npm run certify:local` | Node orchestrator | manual |
| Certification (hosted) | `npm run certify:hosted` | Node orchestrator | manual |

## Frontend Unit Tests (Vitest)

**Config:** `vitest.config.ts`  
**Setup:** `tests/unit/vitest.setup.ts`  
**Test files:** `tests/unit/**/*.test.ts` and `tests/unit/**/*.test.tsx`  
**Path alias:** `@/` resolves to `src/`

### What to test

- **Value coercion** (`src/app/lib/rrlms-models/valueCoercion.ts`) — type guards and converters
- **SLA logic** (`src/app/lib/submissionSla.ts`) — status priority, badge classes
- **Display helpers** (`src/app/lib/rrlms-models/display.ts`) — workflow state formatting, reporting periods
- **Approval display** (`src/app/lib/approvalRuntimeDisplay.ts`) — badge resolution, due-date SLA
- **Mappers** (`src/app/lib/rrlms-models/*Mappers.ts`) — API payload → typed frontend model
- **Any pure function** that computes, transforms, or formats data

### Writing a new test

1. Create `tests/unit/<module-name>.test.ts`
2. Import from `@/app/lib/...` using the path alias
3. Use `describe` / `it` / `expect` from `vitest`
4. For time-dependent logic, use `vi.useFakeTimers()` and `vi.setSystemTime()`
5. Run `npm run test:unit` or `npm run test:unit:watch` for fast feedback

### Example

```ts
import { describe, expect, it } from 'vitest';
import { asString } from '@/app/lib/rrlms-models/valueCoercion';

describe('asString', () => {
  it('converts numbers to string', () => {
    expect(asString(42)).toBe('42');
  });
});
```

## E2E Tests (Playwright)

**Config:** `playwright.config.ts`  
**Specs:** `tests/e2e/*.spec.ts`  
**Fixtures:** `tests/e2e/fixtures/` (custom actors: admin, manager, analyst, reviewer, compliance, anonymous)  
**Support:** `tests/e2e/support/submissionWorkflow.ts` — helpers for creating submissions, lifecycle actions, reviews  
**Bootstrap:** `scripts/e2e/start-stack.mjs` — creates temp SQLite DB, boots backend with dev seed + role scopes

### Running E2E

```sh
npm run test:e2e          # full build + test
npm run test:e2e:production-readiness  # additive route + workflow coverage pass
npm run test:e2e:ci       # test only (assumes build exists)
npm run test:e2e:headed   # visual browser
npm run test:e2e:debug    # debug mode
```

- `npm run test:e2e:production-readiness` is intentionally separate from the existing suite. It walks every primary shell screen, the standalone demo and studio routes, the Requests intake flows, and the report-to-submission creation flow without changing the current smoke and regression specs.

### Databricks-hosted E2E

Use the hosted suite when you need a real Databricks sign-in and a browser-visible run against the deployed app.

```powershell
$env:RRLMS_E2E_BASE_URL = "https://regreport-7474657980342662.aws.databricksapps.com"
npm run test:e2e:databricks
```

- The Databricks suite opens Chromium in headed mode.
- The suite uses one browser shell and one page for the whole scenario: sign in, land on the dashboard, navigate through the live sidebar, and reload in place.
- The hosted spec now waits for route-specific content to render before it moves on. It does not treat a sidebar click alone as success.
- Each hosted run saves viewport review screenshots under `output/playwright/databricks/screenshots/<timestamp>/` so the frontend can be reviewed from real deployed renders instead of guesses.
- The run waits for you to complete the Databricks login in that same browser window before continuing.
- Set `$env:RRLMS_E2E_PAUSE_ON_COMPLETE = "true"` if you want the shell to stay open at the end for manual review. By default the browser stays open briefly before the run exits.
- The remote suite is intentionally a smoke suite. The full local suite in `tests/e2e/` still owns deterministic role-spoofing coverage for admin, manager, analyst, reviewer, compliance, and anonymous flows.

## Certification Packs

### Local

`npm run certify:local`

- Generates the threat model and ownership map docs
- Runs targeted backend policy tests
- Runs the shared security runner with local filters
- Runs the workflow Playwright specs with screenshot evidence
- Runs `k6` smoke when available

### Hosted

`npm run certify:hosted`

- Uses the real Databricks login flow
- Captures hosted route screenshots and Playwright reports
- Optionally summarizes a downloaded Databricks log file when `RRLMS_DATABRICKS_LOG_FILE` is set

See `docs/testing/workflow-certification-inventory.md` for the route and persona inventory that the certification workflows are expected to cover.

## Backend Tests (Python unittest)

**Test files:** `backend/tests/test_*.py`  
**Run:** `npm run test:backend` or `python -m unittest discover backend/tests -v`

## Adding Tests for New Features

1. **Pure logic** → Vitest unit test in `tests/unit/`
2. **Component rendering** → Vitest + React Testing Library in `tests/unit/` (use `.test.tsx`)
3. **API integration / workflow** → Playwright E2E spec in `tests/e2e/`
4. **Backend service** → Python unittest in `backend/tests/`
