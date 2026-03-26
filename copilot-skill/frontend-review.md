# Frontend Deep Review

Date: 2026-03-25 (updated — thorough audit)

Scope: full code-level audit of `src/` covering routes, pages, features, shared components, API layer, state management, types, error handling, hardcoded data, accessibility, testing, styling, and dependencies.

---

## Scorecard

| Area | Rating | Notes |
|------|--------|-------|
| Route coverage | EXCELLENT | 20+ routes, all lazy-loaded, all have error boundaries |
| Page structure | GOOD | Most pages < 300 lines and delegate to feature hooks |
| Feature folders | EXCELLENT | 10 feature dirs, consistent models/hooks/UI split |
| Shared components / ui | EXCELLENT | 51+ UI primitives (Radix), no feature leaks |
| API layer | EXCELLENT | Centralized `apiRequest<T>`, facade in `rrlmsApi.ts`, 8 domain modules |
| State management | GOOD | React Context + `useSyncExternalStore` + feature hooks, no bloat |
| TypeScript types | VERY GOOD | Domain types in `rrlms-models/`, mappers, no `any` abuse |
| Error handling | GOOD | Route-level + data-fetch errors shown, but gaps below |
| Hardcoded data | EXCELLENT | Minimal; constants extracted to models |
| Accessibility | NEEDS WORK | Skip link present, Radix helps, but ARIA gaps remain |
| Testing | MINIMAL | Infrastructure exists (Playwright, Node test runner) but < 5 % coverage |
| Styling | EXCELLENT | Tailwind only, centralized branding via CSS vars, dark mode |
| Dependencies | MOSTLY GOOD | Some unused packages to prune |

---

## Gaps (prioritized)

### P0 — High-priority

1. **Test coverage is < 5 %**
   - Only help-guide and demo features have unit tests (5 files in `tests/unit/`).
   - No unit tests for core workflows (submissions, approvals, catalog).
   - No unit tests for shared libs (`api.ts`, mappers, models).
   - **Fix:** add Vitest + React Testing Library; write tests for `api.ts`, `useTrackedCachedResource`, key mappers, and one page hook (`useSubmissionDetailPage`).

2. **ErrorBoundary exists but is underused**
   - `ErrorBoundary.tsx` has a `TODO: Send to error tracking service`.
   - No `<ErrorBoundary>` wraps around high-complexity feature areas (e.g., `SubmissionDetail`).
   - **Fix:** wire error reporting (env-driven DSN); wrap critical feature sections.

3. **Error messages lack ARIA roles**
   - Error divs render without `role="alert"` or `aria-live="assertive"` — screen readers won't announce failures.
   - Loading states lack `role="status"` / `aria-live="polite"`.
   - Pattern occurs in `Dashboard.tsx`, `ReportCatalog.tsx`, `Analytics.tsx`, and others.
   - **Fix:** add `role="alert"` on error containers, `role="status"` on loading containers.

4. **Missing `htmlFor` on some form labels**
   - Spot-check: `EmailTemplates.tsx` search input has no associated `<label>` with `htmlFor`.
   - Some labels in `ReportCatalogBasicInfoTab.tsx` and `AdminConfigDropdownsTab.tsx` may rely on nesting rather than explicit `htmlFor`.
   - **Fix:** audit all `<label>` + `<input>` pairs and add explicit `htmlFor`/`id` associations.

### P1 — Medium-priority

5. **Inline business logic in `EmailTemplates.tsx` (~lines 30–70)**
   - `normalizeBlockType()`, `toDesignerBlock()`, `toDesignerTemplate()`, `toPayload()` are pure mapping functions defined inside the page file.
   - Violates AGENTS.md "no business logic buried in UI."
   - **Fix:** extract to `src/app/lib/email-template-rendering/mappers.ts`.

6. **Dual icon libraries: MUI + Lucide**
   - Both `@mui/icons-material` and `lucide-react` are installed.
   - No MUI icon imports detected in components — `lucide-react` is the active choice.
   - **Fix:** remove `@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled` (saves ~2–3 MB).

7. **Dual carousel libraries: react-slick + embla-carousel**
   - Both installed. Consolidate to whichever is actively used.

8. **Potential route redundancy: `/reports` vs `/reports-analytics`**
   - Both routes exist; may overlap. Confirm if both are needed or merge.

9. **No automated a11y CI check**
   - Playwright is configured but no axe-core integration or Lighthouse CI step.
   - **Fix:** add `@axe-core/playwright` and a CI step that runs accessibility audits on critical routes.

### P2 — Low-priority / nice-to-have

10. **No Storybook or visual regression tests**
    - Makes component review and design-system consistency harder.

11. **Explicit return types on async handlers**
    - Some async handlers (e.g., `handleSaveTemplate`) lack explicit `Promise<void>` return type.

12. **Consider centralizing a11y checklist for PR reviewers**
    - READMEs under `src/app/components/` mention a11y guidelines — consolidate into one shared checklist.

---

## What's working well

- **Lazy loading & error boundaries**: every route is lazy-loaded with activity tracking and catches errors via `ErrorPage`.
- **Feature folder pattern**: 10 well-structured feature directories separate models, hooks, and UI.
- **Centralized API layer**: `apiRequest<T>` with activity tracking, response mapping, and error parsing — no inline `fetch` calls found.
- **State management**: lightweight (Context + `useSyncExternalStore` + feature hooks), no heavy dependencies.
- **Typed domain models**: types defined once in `rrlms-models/`, mappers maintain safety from API to UI.
- **Tailwind + CSS variables**: consistent styling, dark mode, responsive breakpoints, centralized branding.
- **No hardcoded mock data in production pages**.
- **No feature-specific logic in `components/ui/`** (AGENTS.md compliance).

---

## Recommended next actions (pick any)

| # | Action | Effort | Impact |
|---|--------|--------|--------|
| A | Add `role="alert"` to error containers across pages | Quick | High (a11y) |
| B | Wire ErrorBoundary reporting + wrap `SubmissionDetail` | Quick | High (observability) |
| C | Extract `EmailTemplates` mapping functions to `lib/` | Quick | Med (code quality) |
| D | Remove unused MUI / emotion / react-slick deps | Quick | Med (bundle size) |
| E | Scaffold Vitest + RTL and add 3 example tests | Medium | High (test coverage) |
| F | Add Playwright axe-core a11y CI step | Medium | High (a11y) |
| G | Add `htmlFor`/`id` audit + fix across all forms | Medium | High (a11y) |

Tell me which action(s) to implement and I'll start immediately.
