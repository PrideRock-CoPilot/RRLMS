# AGENTS.md

Breadcrumbs: AGENTS

## Purpose

This repository is moving from a prototype into a Databricks-hosted application. Optimize every change for a human engineer who has no AI context and needs to understand, debug, and extend the system safely.

Deployment and runtime assumptions for Azure Databricks belong in `AZURE_DATABRICKS_ENVIRONMENT.md`. If code depends on platform behavior such as identity, forwarded headers, app resources, environment variables, SQL auth, or state persistence, keep that file current.

The standard is not "works once." The standard is:

- clear ownership
- explicit data flow
- minimal duplication
- stable contracts
- safe operational behavior

If a change makes the code harder to understand without AI assistance, it is the wrong change.

## Current System Snapshot

- Frontend: Vite + React + TypeScript in `src/`
- Frontend integration helpers should live in `src/app/lib/` or feature-local modules, not inside page JSX
- Production backend target: Python API in `backend/app/`
- Archived prototype and Figma reference assets live in `FIGMA/`
- Local development persistence is SQLite in `backend/data/rrlms.db`; production persistence targets Databricks-managed tables
- Shared catalog rule: app-owned database objects must use the `RRLMS_` prefix
- Identity and access: Databricks-managed identity and permissions; do not introduce separate app-local sign-in
- Deployment target: Databricks app, described in `app.yaml`
- Domain: regulatory reporting lifecycle management with audit, approvals, tasks, submissions, and admin configuration

This codebase still contains prototype patterns. New work should move the app toward a maintainable production shape, not deepen prototype shortcuts.

## Non-Negotiable Engineering Rules

### 1. Write for the next human maintainer

- Prefer boring, explicit code over clever abstractions.
- Use names that describe domain intent, not implementation trivia.
- Keep control flow easy to trace from route or page to persistence.
- Remove dead code, placeholder code, and one-off helpers that obscure intent.

### 2. Keep layers clean

- `src/app/routes.tsx` defines routes only.
- `src/app/pages/` owns route-level orchestration and page layout.
- `src/app/components/ui/` stays generic and reusable.
- `src/app/lib/` owns API clients, response mapping, and shared frontend integration helpers.
- Feature-specific UI should live near the feature, not in global shared folders.
- `backend/app/` should own production API behavior.
- `backend/app/api/` should translate HTTP requests into service calls and responses.
- `backend/app/services/` should own business logic.
- `backend/app/repositories/` should own database access.
- `backend/app/sql/` should own bootstrap SQL, managed DDL, and shared table-name definitions.
- `FIGMA/` is an archive only. Files in `FIGMA/` must not be imported, executed, or used as active runtime dependencies.

If route logic or page logic grows beyond simple orchestration, extract a dedicated module.

### 3. No business logic buried in UI or route handlers

- Do not hide workflow rules, due date calculations, approval logic, mapping rules, or HTML generation inside JSX bodies.
- Do not let route files become the only place where domain behavior exists.
- Put non-trivial logic into named functions or modules with clear inputs and outputs.

Examples:

- workflow transition rules belong in a domain or service module
- email template rendering belongs in a dedicated helper, not inline component code
- repeated SQL and audit behavior belongs in reusable server-side helpers

### 4. No copy-paste growth

- If the same pattern appears twice, consider extraction.
- If a third route or page would require copying a large block, refactor before adding it.
- Do not duplicate enums, status strings, role names, workflow states, or frequency values across files.

Create a single source of truth for domain constants and import it where needed.

### 5. Keep files small enough to reason about

- Large files are allowed only when the structure is still obvious.
- When a component mixes view rendering, local state, remote state, validation, and transformation logic, split it.
- When a route mixes parsing, validation, database access, audit logging, and response shaping, split it.

Target code that can be understood in one reading pass.

### 6. Preserve the approved experience

- The current prototype's overall look, navigation model, and functional surface are constraints.
- Do not redesign screens, rename major user-facing concepts, or remove features unless explicitly requested.
- Improvements should increase correctness, accessibility, resilience, responsiveness, and maintainability without changing the recognizable product.
- When replacing mock data with live data, keep visible behavior stable unless a documented defect requires change.

## Frontend Rules

- Use TypeScript for new frontend code.
- Keep pages focused on composition, loading, and user flow.
- Keep reusable components presentational where possible.
- Put data fetching and mutation logic at the page or feature-hook level, not in deep child components.
- Preserve the existing visual structure and interaction model unless there is a concrete defect to fix.
- Do not hardcode production domain data in components unless it is clearly marked temporary mock data.
- Replace repeated inline literals with shared constants or typed options.
- Prefer deriving UI from API data rather than maintaining parallel hardcoded versions in the page.

### Frontend Structure Guidance

When a feature grows, prefer structure like:

- `src/app/pages/<FeaturePage>.tsx` for route entry
- `src/app/components/<feature>/...` or `src/app/features/<feature>/...` for feature-specific UI and hooks
- `src/app/lib/<domain>/...` for API calls, mapping helpers, and shared client-side domain utilities
- shared primitives remain in `src/app/components/ui/`

Do not put feature-specific logic into `components/ui`.

## Backend Rules

- Use Python for new production backend code.
- Validate all request params and bodies for mutating endpoints.
- Keep request parsing, domain logic, and persistence separate.
- Use transactions or another explicit atomic write strategy for multi-step writes.
- Every create, update, deactivate, approval, or assignment action must consider audit logging.
- Prefer soft delete or deactivation for regulated entities; do not hard delete historical records unless explicitly required and documented.
- Return stable, predictable JSON response shapes.
- Log enough context to debug failures without exposing sensitive data.
- Use parameterized SQL only; never build production queries by string concatenation with user input.
- Treat Databricks identity as the source authentication context. If app roles are needed, map them from Databricks identity and managed configuration instead of creating a parallel auth system.

### Backend Structure Guidance

The archived Node prototype is route-heavy. Do not restore production behavior from `FIGMA/server/routes/*.js` or add new logic there.

When behavior becomes non-trivial, introduce modules such as:

- `backend/app/api/` for HTTP endpoints
- `backend/app/services/` for business logic
- `backend/app/repositories/` for database access
- `backend/app/lib/` for shared validation, audit, configuration, and response helpers
- `backend/app/sql/` for table definitions, bootstrap DDL, and named queries when needed

Keep the route file thin once complexity appears.

### Query Organization Rules

- Do not keep application queries in one massive monolithic file.
- Queries must be stored in a file-based layout under `backend/app/sql/` or a feature-specific query directory.
- Each named query must have its own file so engineers can locate, review, and fix it quickly.
- Organize query files by domain or feature, then by operation.
- File names must describe intent, for example `get_submission_detail.sql`, `list_open_tasks.sql`, or `insert_audit_event.sql`.
- Repositories may load and execute these query files, but should not become a dumping ground for large inline SQL strings.
- If multiple queries are always changed together, keep them in the same folder, not the same file.
- Do not use `SELECT *` in committed application queries.
- Every `SELECT` query must list the required columns explicitly and use deliberate aliases when the API or service contract depends on a specific name.
- For Azure Databricks execution through the Python SQL connector, use native parameterized queries supported by the connector version in the repo and bind values through `?` placeholders with parameter sequences rather than interpolating runtime values into SQL strings.
- Write queries so a schema change is visible in code review instead of being silently pulled into application behavior.

Monolithic bad. Modular good.

## Databricks Migration Guardrails

The target runtime is a Databricks app, so code must move toward stateless, replaceable infrastructure.

- Treat SQLite as a development bootstrap, not the long-term production architecture.
- Do not introduce new production-critical dependencies on local files, in-process memory, or node-local state.
- Do not store durable application state in React component state beyond the current view session.
- Read configuration from environment variables or managed configuration sources.
- Keep persistence replaceable so migration from SQLite to Databricks SQL, Delta, or another managed store does not require UI rewrites.
- In shared Databricks catalogs or schemas, all application-owned tables, views, and related objects must use the `RRLMS_` prefix.
- Do not build bespoke username/password auth, local session state, or an app-owned identity store for this application.
- Prefer workspace- or service-principal-based Databricks authentication patterns that align with Databricks-managed identity.
- Favor idempotent operations where possible.
- Use UTC or ISO-8601 timestamps consistently across API and persistence boundaries.
- Use structured logging and meaningful error messages.

### Production Safety Rules

- No destructive startup behavior in production.
- Seed data must be development-only and behind an explicit environment flag.
- Do not run automatic data mutation on server startup unless the behavior is intentional, documented, and safe in production.

## Data Contract Rules

- Define domain concepts once and reuse them.
- Keep naming consistent within a layer.
- If database fields use snake_case and frontend types use camelCase, map them explicitly at the boundary.
- Do not mix multiple naming conventions inside the same module.
- Avoid leaking raw storage concerns into the UI.
- Centralize physical table names so the `RRLMS_` prefix is defined once and reused consistently.
- Keep Databricks identity fields and app-domain role fields distinct in code and payloads.

If an API contract changes:

- update the calling frontend code
- update any shared types or mapping code
- update relevant documentation

## Dependency Rules

- Do not add a new dependency when a small local utility would be clearer.
- Do not add multiple libraries that solve the same problem.
- Prefer platform features and existing repo patterns unless there is a clear technical reason not to.
- Remove unused dependencies and imports as part of related work.

## Testing and Verification

This repository does not yet have a mature automated test harness. That is not an excuse to ship unverifiable behavior.

For every meaningful change:

- run `npm run build`
- run a targeted Python validation for backend changes, such as import, compile, or test execution
- verify the impacted user flow or API path directly
- document any verification gaps in the change summary

For new business logic:

- prefer extracting pure functions that are easy to test
- add focused tests when test tooling is available
- avoid burying logic in places that cannot be tested in isolation

## Definition of Done

A change is not complete unless it:

- preserves or improves readability
- avoids introducing duplicate sources of truth
- keeps domain rules in explicit, named modules
- respects audit and historical data requirements
- moves the app toward stateless Databricks-friendly behavior
- includes build verification and any necessary documentation updates

## Anti-Patterns To Reject

- giant route files that combine validation, SQL, audit writes, and response shaping
- giant page components that combine mock data, business rules, UI rendering, and side effects
- repeated status strings or role names copied across UI and server files
- hidden startup mutations
- production logic that depends on local SQLite quirks
- reintroducing runtime dependencies on files archived under `FIGMA/`
- unprefixed shared-catalog tables for RRLMS-owned data
- bespoke authentication flows that bypass Databricks identity
- UI rewrites disguised as backend migration work
- comments that explain missing architecture instead of implementing it
- abstractions introduced "just in case"

## Decision Rule

When choosing between a faster shortcut and a clearer structure, choose the clearer structure unless there is a measured performance or delivery reason not to.

Assume the next maintainer is competent, busy, and has no session history. Make the code explain itself.
