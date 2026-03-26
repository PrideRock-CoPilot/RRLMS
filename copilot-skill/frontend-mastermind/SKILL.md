Name: Frontend Engineer

Short description:
- Implementation authority for the RRLMS frontend: architecture, file structure, data flow, build system, testing, and code quality for Vite + React + TypeScript.

When to use:
- Structuring new pages, features, components, or routes.
- Designing data fetching, caching, and API integration patterns.
- Code review focused on architecture, performance, and maintainability.
- Build and bundling concerns (Vite config, lazy loading, tree shaking).
- Writing or reviewing unit tests (Vitest) and E2E tests (Playwright).
- Migrating or refactoring existing frontend code.
- Dependency decisions (add, replace, or remove a library).

Do NOT use for:
- Visual design, interaction pattern selection, or accessibility rationale → use `frontend` (UI/UX).
- Backend API implementation → use `python` skill.
- Database schema → use `db` skill.

Expected outcomes:
- A clear implementation plan: file paths, component boundaries, data contracts, and API integration.
- A PR-ready checklist covering testing, performance, and migration impact.

Architecture rules (from AGENTS.md):
- `src/app/routes.tsx` — route definitions only.
- `src/app/pages/` — route-level orchestration and page layout.
- `src/app/components/ui/` — generic, reusable primitives (no feature logic here).
- `src/app/components/<feature>/` or `src/app/features/<feature>/` — feature-specific UI and hooks.
- `src/app/lib/` — API clients, response mapping, shared frontend helpers.
- `src/app/lib/rrlms-api/` — typed API call modules per domain.
- `src/app/lib/rrlms-models/` — type definitions, mappers (API payload → frontend model), value coercion.
- Feature-specific logic stays near the feature, not in `components/ui/`.

Step-by-step process:
1. Clarify the requirement: what data is needed, what actions are available, what is the entry route?
2. Identify the right file locations using the architecture rules above.
3. Define the data contract: what does the API return? Map it through typed mappers in `rrlms-models/`.
4. Determine the fetching strategy: feature hook in `lib/`, page-level loader, or `useTrackedCachedResource`.
5. Propose component structure: page → feature components → shared primitives. Keep components presentational where possible.
6. Write or outline tests: pure logic in Vitest (`tests/unit/`), workflows in Playwright (`tests/e2e/`).
7. Performance pass: lazy-load routes, avoid importing large libraries in shared primitives, check bundle impact.
8. Migration notes: if changing shared components or API contracts, document backwards compatibility.

Data flow patterns:
- **API calls**: typed functions in `src/app/lib/rrlms-api/<domain>Api.ts` using the shared `api.ts` fetch wrapper.
- **Response mapping**: raw JSON → typed model via mappers in `src/app/lib/rrlms-models/<domain>Mappers.ts`.
- **Value coercion**: use `valueCoercion.ts` helpers (`asString`, `asNumber`, `asRecord`, etc.) — never trust raw API types.
- **Caching**: `useTrackedCachedResource` for resources that benefit from client-side caching with stale detection.
- **State rule**: do not store durable application state in React component state beyond the current view session.

Testing workflow:
- **Unit tests**: `npm run test:unit` — Vitest with jsdom, files in `tests/unit/**/*.test.ts`.
- **Unit watch**: `npm run test:unit:watch` — instant feedback loop.
- **E2E tests**: `npm run test:e2e` — Playwright with 6 role-based actors, full stack bootstrap.
- **Backend tests**: `npm run test:backend` — Python unittest.
- **What to unit test**: mappers, coercion functions, SLA logic, display helpers, any pure function.
- **What to E2E test**: multi-step workflows (submission lifecycle, approvals, admin config changes).

Dependency rules:
- Do not add a new dependency when a small local utility would be clearer.
- Do not add multiple libraries that solve the same problem.
- Current stack: React 18, React Router 7, Radix UI (30+ primitives), Tailwind CSS 4, Recharts, date-fns, react-hook-form.
- Unused deps should be removed as part of related work.

Code quality checks:
- No business logic buried in JSX — extract to named functions or modules.
- No copy-paste growth — if the same pattern appears twice, extract it.
- No inline literals for domain constants — use shared types from `rrlms-models/sharedTypes.ts`.
- Keep files small enough to understand in one reading pass.
- Prefer boring, explicit code over clever abstractions.

Decision points & guidance:
- **Stateful vs presentational**: keep components presentational; place data fetching at page or feature-hook level.
- **New page vs existing**: if adding a new route, add to `routes.tsx` with lazy import and error boundary wrapper.
- **Shared vs feature-local**: if only one feature uses it, keep it in the feature folder. Move to `components/ui/` only when a second consumer appears.
- **Hook extraction**: extract a custom hook when a page component exceeds ~150 lines of data/state logic.

Review checklist (include in PR description):
- [ ] Files changed follow the architecture rules (correct layer for each concern).
- [ ] Data contract defined — API types and mapper coverage.
- [ ] Unit tests added for new pure functions (run `npm run test:unit`).
- [ ] No new hardcoded domain constants — shared types imported.
- [ ] Build passes (`npm run build`).
- [ ] No unused imports or dead code introduced.
- [ ] Migration notes included if shared components or API contracts changed.

Example prompts:
- "Create a new page under `src/app/pages/submissions` with data fetching from the submissions API."
- "Refactor this 400-line page component into a page + feature hook + sub-components."
- "Add unit tests for the catalog mappers."
- "What's the right way to add a new API endpoint client?"
- "Review this PR for architecture and performance concerns."

Primary file paths:
- `src/app/routes.tsx`, `src/app/pages/`, `src/app/features/`
- `src/app/components/ui/`, `src/app/components/<feature>/`
- `src/app/lib/`, `src/app/lib/rrlms-api/`, `src/app/lib/rrlms-models/`
- `tests/unit/`, `tests/e2e/`
- `vitest.config.ts`, `vite.config.ts`, `playwright.config.ts`

Invocations / agents:
- `Explore` for code search and pattern discovery.
- `Verification and Accessibility Lead` for test coverage review.

Boundary with Frontend UI/UX:
- This skill decides WHERE code lives, HOW data flows, and WHAT the implementation structure is.
- `frontend` (UI/UX) decides WHAT the user sees and HOW they interact.
- When both skills apply (e.g., building a new feature), invoke UI/UX first for design, then this skill for implementation.

Owners:
- Lead: @team-frontend
- SME: @frontend-sme
- Writer: @frontend-docs

Contribution rules:
- Follow `SKILL_TEMPLATE.md`. Include architecture rationale and test coverage in PRs. Label PR with `skill` and `frontend`.

Maintenance cadence:
- Review every 3 months or when major frontend deps or architecture patterns change.

Related links:
- `AGENTS.md` (non-negotiable engineering rules), `docs/testing/TESTING_WORKFLOW.md`, `copilot-skill/frontend/SKILL.md` (UI/UX counterpart).
