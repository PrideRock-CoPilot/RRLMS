---
name: db
description: Database review guidance for RRLMS schema design, query shape, repository contracts, SQLite-to-Databricks portability, and audit-safe persistence. Use when changing tables, SQL files, repositories, physical naming, response mapping, data migration, or production data behavior.
---

# Database

Use this skill to keep data access boring, explicit, and portable between the local SQLite bootstrap and the Databricks production target.

## Read First

- `AGENTS.md`
- `DATABASE.md`
- `AZURE_DATABRICKS_ENVIRONMENT.md`
- `backend/app/sql/table_names.py`
- `backend/app/sql/bootstrap.py`
- `backend/app/sql/README.md`

## Core File Map

- `backend/app/sql/queries/`
- `backend/app/sql/ddl/create_all_tables.sql`
- `backend/app/repositories/`
- `backend/app/services/`
- `backend/app/schemas/`
- `backend/app/domain/`
- `src/app/lib/rrlms-api/`
- `src/app/lib/rrlms-models/`

## RRLMS Data Invariants

- Keep app-owned physical objects prefixed with `RRLMS_`.
- Keep committed application SQL in files under `backend/app/sql/`, not inline strings.
- Keep one query per file when the query is part of the production contract.
- Keep every `SELECT` explicit. Do not use `SELECT *`.
- Keep runtime values parameterized with `?` placeholders and bound parameter sequences.
- Keep snake_case to camelCase mapping explicit at the boundary.
- Keep audit and historical retention in mind for every create, update, deactivate, approval, assignment, and export flow.
- Keep SQLite as a development convenience, not as the production design center.

## Workflow

1. Identify the business entity and the owning service.
   Start with the route or service entry point, then trace the repository and query files that back it.
2. Check contract boundaries.
   Verify request schema, service model, repository mapping, SQL column aliases, and frontend mapper all agree.
3. Check physical design.
   Confirm table names, status sources, role names, and workflow constants are not duplicated across modules.
4. Check Databricks portability.
   Reject patterns that depend on SQLite-only behavior, startup mutation, local file state, or string-built SQL.
5. Check operational safety.
   Confirm multi-step writes are atomic, audit-worthy changes are durable, and production bootstraps remain explicit and operator-invoked.
6. Run targeted verification and summarize the delta.

## Default Verification

- `npm run build`
- `npm run check:python`
- `python -m unittest discover backend/tests -v`

Use these when schema or Databricks execution behavior changes:

- `npm run databricks:check`
- `python scripts/bootstrap_databricks_schema.py --help`

## Output Format

- Contract change: request, service, repository, SQL, and frontend mapping impact
- Safety check: audit, transactions, retention, and startup behavior
- Portability check: SQLite-only assumptions vs Databricks-safe behavior
- Review result: `safe`, `needs refactor`, or `release blocker`

## Use With Other Skills

- Use `regulatory-domain-review` when the data change touches workflow semantics, due dates, approvals, or compliance evidence.
- Use `databricks` when the question is really about warehouse auth, bundle wiring, or runtime capacity.
- Use `go-live-readiness` when database findings need to be folded into a final release decision.
