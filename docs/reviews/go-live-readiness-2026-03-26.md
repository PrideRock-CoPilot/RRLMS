# Go-Live Readiness Review

Breadcrumbs: docs > reviews > go live readiness 2026 03 26

## Purpose

Record the current release decision for the Databricks-hosted RRLMS production target using the latest local verification evidence and the standing domain, security, and hosted-runtime review artifacts.

Release target under review:
- RRLMS Databricks-hosted production go-live

Review date:
- 2026-03-26

## Commands Run

| Command | Status | Notes |
|---------|--------|-------|
| `npm run build` | Passed | Frontend and `video-studio` build completed. Vite still reports a large-chunk warning for `main`. |
| `python -m unittest discover backend/tests -v` | Passed | 126 backend tests passed. |
| `npm run verify:repo` | Passed | Repository verification completed successfully. |
| `python scripts/repo_file_audit.py --report docs/reviews/repo-file-audit-2026-03-25.md` | Passed | Current repo audit report shows `Failed: 0`. |
| `npm run databricks:bundle:validate` | Passed | Bundle validation wrapper completed successfully. |
| `npm run databricks:check` | Passed | Workspace auth passed using the local `dev` Databricks CLI profile; SQL auth also passed against the configured warehouse (`catalog=workspace`, `schema=default`). |
| `npm run certify:hosted` | Passed with warning | Hosted Databricks certification pack completed successfully with real sign-in, route screenshots, and pre-auth guard coverage. Slow-log summary was skipped because `RRLMS_DATABRICKS_LOG_FILE` was not set. |

## Specialist Findings

### Application Code and Verification

- The local engineering baseline is materially stronger than the prior review state.
- Build, backend tests, repo verification, and repo file governance are all green.
- The repo audit report at `docs/reviews/repo-file-audit-2026-03-25.md` now records `482` passed files, `0` failed files, and `28` exempt files.
- The remaining frontend technical debt visible in local verification is the Vite bundle-size warning on the main chunk.
- Hosted route evidence now exists for dashboard, report catalog, submission queue, approval inbox, approval history, admin configuration, and refresh behavior through the Databricks-authenticated smoke suite.

### Databricks Runtime and Deployment

- The Databricks bundle validation path is working locally.
- Databricks workspace authentication is working locally through the `dev` CLI profile.
- The Databricks connectivity gate is green locally: `npm run databricks:check` now passes both workspace and SQL auth.
- Hosted Databricks certification now passes with a warning-state manifest because the optional slow-log summary was skipped when `RRLMS_DATABRICKS_LOG_FILE` was not provided.
- The remaining hosted-runtime evidence gap is operational performance review from downloaded Databricks logs, not basic login, SQL connectivity, or route rendering.

### Domain and Workflow Readiness

- The standing workflow review in `docs/reviews/end-to-end-reporting-gap-matrix-2026-03-20.md` still identifies critical gaps if this release is meant to replace the current manual Access-based internal workflow end to end.
- The unresolved critical items include remediation after denial, richer reviewer actions, backup or escalation approvers, all-of or any-of approval semantics, real outbound approval email, production review links, reminder cadence, escalation automation, embedded SharePoint or Excel review, and workbook-to-multiple-report modeling.
- Those gaps are compatible with an internal tracking pilot only if they are explicitly scoped out of the release decision.

### Security and Operational Controls

- The current threat model in `docs/security/repo-threat-model.md` still leaves production storage hardening, audit retention, dependency rerun cadence, and performance tightening as residual operational gaps.
- These are not local code blockers by themselves, but they do mean hosted and operational evidence is still incomplete for production signoff.

### Release Candidate Control

- The working tree is still very dirty across a large number of tracked files.
- A production go-live decision should not rely on a workspace state that has not been cut into a clean release candidate commit or branch tip.

## Blocker Matrix

| Severity | Area | Finding | Evidence | Required next action |
|----------|------|---------|----------|----------------------|
| blocker | release-control | There is no clean release candidate state yet. | `git status --short` still shows a large dirty worktree. | Cut or stage a clean candidate branch or commit for signoff and retest from that state. |
| blocker | domain | Full manual-workflow replacement gaps remain unresolved. | `docs/reviews/end-to-end-reporting-gap-matrix-2026-03-20.md` | Either close the critical workflow gaps or formally narrow go-live scope to an internal tracking pilot. |
| high | security-operations | Hosted certification is now collected, but storage-hardening, audit-retention, dependency-rerun cadence, and performance evidence are still incomplete. | `docs/security/repo-threat-model.md`; hosted pack `output/security-certification/hosted/2026-03-26T12-46-57-310Z-hosted/artifact-manifest.json` | Collect the remaining operational control evidence and, if needed for signoff, rerun the hosted pack with `RRLMS_DATABRICKS_LOG_FILE` set to a downloaded Databricks log file. |
| medium | frontend-performance | Main frontend bundle still exceeds the warning threshold. | `npm run build` output on 2026-03-26 | Plan chunking work before general rollout, or waive for pilot scope with owner and date. |

## Recommendation

Recommendation: `no-go`

Rationale:
- The local code-quality and test baseline is now green.
- The Databricks connectivity and hosted route-evidence lanes are now green enough to support a real deployment review.
- The release candidate state is not yet clean.
- The existing workflow review still shows critical gaps if the intended release scope is full replacement of the manual internal process.

## Conditions To Move Toward Go

1. Cut a clean release candidate and rerun the full verification set from that exact candidate state.
2. Decide explicitly whether the release scope is:
   - an internal tracking pilot with documented workflow limitations, or
   - a full production replacement of the current manual reporting workflow.
3. If the target is full replacement, close or waive the critical items from `docs/reviews/end-to-end-reporting-gap-matrix-2026-03-20.md`.
4. If performance evidence is required for signoff, rerun the hosted certification pack with `RRLMS_DATABRICKS_LOG_FILE` set to a downloaded Databricks app log file so the slow-log summary is included.

## Follow-Up Docs Before Deploy

- `AZURE_DATABRICKS_ENVIRONMENT.md`
- `docs/reviews/end-to-end-reporting-gap-matrix-2026-03-20.md`
- `docs/security/repo-threat-model.md`
- hosted certification evidence under `docs/testing/`
