# Repository File Governance

Breadcrumbs: guidelines > repository file governance

## Purpose

Define the file hygiene rules that keep RRLMS readable for a human maintainer who does not have AI session context.

## Core Standard

- Prefer explicit modules over repeated inline logic.
- If logic, literals, mapping rules, or workflow behavior appears in two places, move it into a named shared module before adding a third use.
- Keep files small enough to understand in one reading pass.
- Large files are allowed only when they are thin barrels or composition shells. They must not become the place where behavior is hidden.
- Comments must explain intent, seams, or invariants. Comments that restate syntax do not count as meaningful documentation.

## Required Top-Of-File Metadata

Comment-capable code files must start with metadata that includes all three fields:

- `Breadcrumbs`
- `Purpose`
- `Public contract`

The metadata must describe where the file fits, why it exists, and what it exports or guarantees.

Markdown documents must include:

- an H1
- a `Breadcrumbs:` line near the top
- a `## Purpose` section

JSON files are exempt because the format cannot safely carry comments.

## Code-Only Line Counting

Code-only line counts exclude:

- blank lines
- header comments
- docstrings
- comment-only lines

For React and frontend modules, decorative JSX-only lines are not counted when they contain no executable logic.

## File Size Caps

- Query and helper files: `<= 80` code-only LOC
- Utility, model, mapper, and hook files: `<= 150` code-only LOC
- Component, service, repository, and style-module files: `<= 200` code-only LOC
- Page, router, orchestrator, and test-spec files: `<= 250` code-only LOC
- Human-authored DDL source files: `<= 200` code-only LOC per domain file

If a file exceeds its cap, split by responsibility rather than adding exceptions.

## Section Comments

Any file above `120` code-only LOC must contain meaningful section comments that mark the major phases of the file.

Examples:

- data coercion and boundary mapping
- request parsing and authorization
- derived state and user actions
- export formatting and response shaping

Section comments should help a reader navigate the file. They are breadcrumbs inside the file, not filler.

## Exemptions

The audit still inventories these files, but they are exempt from header, breadcrumb, comment, and LOC-cap failures:

- archive content under `FIGMA/`
- machine-managed artifacts such as lockfiles
- generated schema outputs and generated bundles
- formats that cannot safely carry comments without breaking the file contract

## Failure Conditions

The repo audit fails a non-exempt file when any of these conditions are present:

- `LOC_LIMIT`
- `MISSING_HEADER`
- `MISSING_BREADCRUMBS`
- `MISSING_SECTION_COMMENTS`
- `REDUNDANT_FILE`
- `SQL_BOUNDARY_BYPASS`
- `AUTH_HEADER_BYPASS`
- `MAIL_DELIVERY_BYPASS`
- `API_CLIENT_BYPASS`

## Architecture Boundary Guardrails

- Production startup must stay read-only. Schema bootstrap, seed loading, and data backfills belong in explicit ops commands, not in `backend/app/main.py`.
- Backend service modules must not call low-level repository SQL helpers such as `_fetch_*_sql`, `_execute_sql`, `_insert`, `_update`, or `_upsert`.
- Databricks forwarded auth headers may only be parsed inside the auth modules under `backend/app/lib/auth*`.
- Mail transport libraries such as `smtplib` and `EmailMessage` may only appear in the notification delivery adapter.
- Frontend code outside `src/app/lib/rrlms-api/` must not call `apiRequest(...)` directly.
- Ops and infrastructure code may stay separate, but production runtime code must never invoke those ops paths implicitly.

## Cleanup Expectations

- Delete obsolete planning or staging files once their useful content has been merged into durable documentation.
- Keep route, page, and service entrypoints thin by pushing behavior into named modules.
- Preserve public behavior while improving ownership and readability.
- Treat the generated audit report in `docs/reviews/` as an operational artifact that should stay current after structural changes.
