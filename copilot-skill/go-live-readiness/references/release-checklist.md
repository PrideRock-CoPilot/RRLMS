# RRLMS Go-Live Checklist

Use this file when the task is a full release decision instead of a narrow fix.

## Core docs to review

- `AGENTS.md`
- `README.md`
- `AZURE_DATABRICKS_ENVIRONMENT.md`
- `docs/testing/TESTING_WORKFLOW.md`
- `docs/security/repo-threat-model.md`
- `docs/reviews/end-to-end-reporting-gap-matrix-2026-03-20.md`

## Baseline evidence

- `npm run build`
- `npm run check:python`
- `python -m unittest discover backend/tests -v`
- `npm run verify:repo`

## Add when the release touches browser flows

- `npm run testing:fast`
- `npm run certify:local`

## Add when the release depends on hosted Databricks behavior

- `npm run databricks:bundle:validate`
- `npm run databricks:check`
- `npm run certify:hosted`

## Add when the release depends on scale or latency

- `npm run load:smoke`
- `npm run load:step`

## Release matrix fields

- area
- status
- evidence
- owner
- due date
- blocker or waiver note
