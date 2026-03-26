---
name: go-live-readiness
description: Coordinate final production-readiness reviews and release evidence for RRLMS. Use when preparing for go-live, deployment approval, release freeze, hosted certification, or a final blocker review across security, data, Databricks runtime, testing, documentation, and unresolved operational risks.
---

# Go Live Readiness

Use this skill to turn a broad "are we ready?" question into a concrete release decision with evidence, blockers, owners, and next actions.

Read `references/release-checklist.md` when the task is a full release gate instead of a narrow review.

## Read First

- `AGENTS.md`
- `README.md`
- `AZURE_DATABRICKS_ENVIRONMENT.md`
- `docs/testing/TESTING_WORKFLOW.md`
- `docs/security/repo-threat-model.md`
- `docs/reviews/end-to-end-reporting-gap-matrix-2026-03-20.md`

## Specialist Stack

- `regulatory-domain-review` for workflow and policy correctness
- `security` for trust boundaries and data protection
- `db` for schema, query, and contract safety
- `databricks` for deployment, runtime, and performance posture
- `documentation-governance` for runbooks, help content, and release evidence
- `frontend-mastermind` when a blocker is really a UI or app-architecture regression

## Workflow

1. Fix the exact release target first.
   Record the environment, release window, and date under review. Do not leave "today" or "latest" ambiguous in a signoff artifact.
2. Establish the minimum evidence set.
   Start with build, Python validation, backend tests, and the repo verification path. Add hosted and performance evidence when the release depends on Databricks runtime behavior.
3. Run the specialist passes deliberately.
   Do not blend domain gaps, security risks, data-contract problems, and documentation drift into one undifferentiated note.
4. Collapse findings into a release matrix.
   Use `blocker`, `high`, `medium`, `low`, or `waived` and attach owner, evidence, and required next action.
5. Decide go or no-go explicitly.
   A release recommendation without blockers, waivers, and verification gaps is incomplete.

## Baseline Verification

- `npm run build`
- `npm run check:python`
- `python -m unittest discover backend/tests -v`
- `npm run verify:repo`

Use these when the release depends on browser flows or hosted runtime behavior:

- `npm run testing:fast`
- `npm run certify:local`
- `npm run certify:hosted`
- `npm run databricks:bundle:validate`
- `npm run databricks:check`

Use these when the release depends on capacity or latency:

- `npm run load:smoke`
- `npm run load:step`

## Exit Criteria

- No unresolved `blocker` issues
- Every `high` issue has an owner and dated plan, or the release is marked no-go
- Databricks runtime assumptions are current in `AZURE_DATABRICKS_ENVIRONMENT.md`
- Help, operator, or rollout docs match the shipped behavior
- Verification gaps are named explicitly instead of implied away

## Output Format

- Release target and date
- Commands run and pass or fail status
- Specialist findings by area
- Blocker matrix
- Recommendation: `go`, `go with dated conditions`, or `no-go`
- Follow-up docs that must be updated before deploy

## Related Skills

Use the installed `playwright`, `security-best-practices`, `security-threat-model`, `security-ownership-map`, `slides`, and Figma skills when the release requires deeper specialty work or polished evidence artifacts.
