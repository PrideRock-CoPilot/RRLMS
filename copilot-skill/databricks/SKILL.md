---
name: databricks
description: Deployment, runtime, performance, and operational guidance for the RRLMS Azure Databricks app. Use when changing app.yaml wiring, bundle resources, Databricks auth, SQL auth mode, startup readiness, seed or backfill flows, hosted testing, runtime metrics, or go-live performance checks.
---

# Databricks

Use this skill to keep the live app aligned with Azure Databricks Apps behavior instead of local prototype assumptions.

## Read First

- `AGENTS.md`
- `AZURE_DATABRICKS_ENVIRONMENT.md`
- `README.md`
- `app.yaml`
- `databricks.yml`
- `resources/rrlms.app.yml`

## Core File Map

- `backend/app/config.py`
- `backend/app/lib/databricks_runtime.py`
- `backend/app/lib/databricks_sql_gateway.py`
- `backend/app/lib/runtime_metrics.py`
- `backend/app/lib/performance_logging.py`
- `backend/app/services/runtime_readiness_service.py`
- `scripts/databricks_*.ps1`
- `scripts/test_databricks_connection.py`
- `tests/databricks-e2e/`
- `tests/load/`

## RRLMS Databricks Invariants

- Keep Databricks-managed identity as the only production identity source.
- Keep request auth and SQL auth as explicit, separate controls.
- Keep production startup read-only.
- Keep schema bootstrap, dummy seed, UI-volume seed, and backfills as explicit operator actions only.
- Keep durable state in governed Databricks resources, not in local files or process memory.
- Keep `RRLMS_` prefixes on app-owned shared-catalog objects.
- Keep unattended workflow automation on scheduled jobs, not browser traffic.
- Keep performance review grounded in runtime metrics, slow-path logs, and k6 evidence.

## Workflow

1. Identify the exact environment and date under review.
   Use absolute environment names and concrete dates when discussing readiness or regressions.
2. Validate configuration wiring.
   Check `app.yaml`, bundle resources, required environment variables, and auth mode assumptions before touching code.
3. Validate startup and mutation posture.
   Confirm the app does not create schema, seed data, or backfill records during startup.
4. Validate hosted behavior.
   Trace forwarded headers, health checks, readiness failures, static serving, and Databricks-authenticated flows.
5. Validate performance and capacity.
   Review SQL gateway limits, cache TTLs, runtime metrics, slow-log thresholds, and k6 acceptance targets from the README.
6. Produce operator-facing output.
   State blockers, required runbook updates, exact commands, and any evidence still missing from the hosted lane.

## Default Verification

- `npm run build`
- `npm run check:python`
- `npm run databricks:bundle:validate`
- `npm run databricks:check`

Use these when the release depends on hosted or performance evidence:

- `npm run certify:hosted`
- `npm run load:smoke`
- `npm run load:step`

## Output Format

- Environment reviewed
- Auth model reviewed
- Startup safety result
- Deployment or bundle result
- Performance result
- Required operator follow-up

## Use With Other Skills

- Use `db` when the issue is really about schema layout, query shape, or repository contracts.
- Use `security` when the change affects trust boundaries, forwarded-header handling, or secret exposure.
- Use `documentation-governance` when Databricks assumptions changed and the runbooks or architecture docs need to move with the code.
- Use `go-live-readiness` when this becomes part of a release gate.
