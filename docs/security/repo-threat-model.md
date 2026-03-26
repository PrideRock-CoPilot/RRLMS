# RRLMS Repository Threat Model

This document is repo-grounded. It ties the current codebase and certification program to concrete assets, trust boundaries, abuse paths, mitigations, and evidence sources.

- Scope: `backend/app/`, `src/`, `tests/`, `testing/security/`, Databricks-hosted deployment behavior
- Authentication source: Databricks-managed identity only
- Primary evidence lanes: policy, edge, workflow, dependency, performance
- Ownership assumption: sparse until proven otherwise; the current git history shows a single dominant maintainer and no committed `CODEOWNERS`

## Core assets

- submission data, report definitions, approval assignments, audit history, exports, configuration, and Databricks deployment posture

## Trust boundaries

1. Browser -> Databricks auth -> deployed app shell
2. Frontend shell -> FastAPI routes
3. Route layer -> services -> repositories
4. Application -> Databricks SQL / SQLite development backend
5. External review links / storage URLs -> authenticated user sessions

## Threats
### TM-01 — Protected submission data and approval state

- Trust boundary: Databricks identity -> FastAPI route authorization -> repository reads
- Abuse path: Anonymous or wrong-role actor reaches protected APIs through mis-scoped route guards or forwarded-header trust errors.
- Current mitigations: Closed-by-default access checks, review-link authorization, scoped role assignments, local security suites 01 and 03.
- Automated evidence: backend/tests/test_security_remediation.py, backend/tests/test_review_links_authz.py, testing/security suite 01-auth-authz, testing/security suite 03-access-control, tests/e2e/shell-navigation.spec.ts
- Owner: Sparse ownership; current git history indicates a single primary maintainer.
- Residual gap: Hosted lane still depends on manual Databricks sign-in and should keep growing pre-auth leakage checks.

### TM-02 — Review links and approval actions

- Trust boundary: Email-delivered token -> review-link resolver -> approval assignment authorization
- Abuse path: Wrong actor reuses a review token or guesses workflow URLs to approve another user’s assignment.
- Current mitigations: Review-link token lookup returns not-found for wrong actors; action access goes through assignment authorization checks.
- Automated evidence: backend/tests/test_review_links_authz.py, backend/tests/test_authorization_access.py, tests/e2e/submission-workflow.spec.ts
- Owner: Sparse ownership; current git history indicates a single primary maintainer.
- Residual gap: Need continued workflow coverage for deny/request-clarification paths in hosted mode.

### TM-03 — Configuration, role scopes, user agreements, and notification rules

- Trust boundary: Admin UI -> config APIs -> repository mutations -> audit log
- Abuse path: Non-admin users mutate configuration or admins change critical config without auditable evidence.
- Current mitigations: Admin-only config routes, append-only audit expectations, workflow/admin Playwright coverage.
- Automated evidence: backend/tests/test_security_remediation.py, testing/security suite 06-audit-logging, tests/e2e/admin-config.spec.ts
- Owner: Sparse ownership; current git history indicates a single primary maintainer.
- Residual gap: Need continued manual review of high-impact config changes in production because technical tests do not replace change-management controls.

### TM-04 — Export files, artifact links, and browser-delivered content

- Trust boundary: API response shaping -> browser download/open flows -> third-party storage links
- Abuse path: Unsafe URLs, over-broad export access, or formula injection leak PHI/PII outside intended owners.
- Current mitigations: Unsafe URL validation, owner-or-admin export checks, formula neutralization for tabular exports.
- Automated evidence: backend/tests/test_security_remediation.py, testing/security suite 05-data-protection, tests/e2e/audit-approval-history.spec.ts, tests/e2e/submission-workflow.spec.ts
- Owner: Sparse ownership; current git history indicates a single primary maintainer.
- Residual gap: Artifact destinations are still external links; production storage hardening and retention controls remain an operational concern.

### TM-05 — Transport and browser security posture

- Trust boundary: Public internet -> Databricks app edge -> browser shell
- Abuse path: Missing HSTS, permissive headers, or disclosure-heavy error surfaces expose the app to downgrade, clickjacking, or data leakage.
- Current mitigations: Header-focused edge suites, Databricks hosted Playwright route review, no separate app-local sign-in.
- Automated evidence: testing/security suite 02-api-headers, testing/security suite 08-error-handling, testing/security suite 09-transport-security, tests/databricks-e2e/
- Owner: Sparse ownership; current git history indicates a single primary maintainer.
- Residual gap: Hosted transport checks rely on deployed configuration and should be rerun for each environment.

### TM-06 — Audit trail integrity

- Trust boundary: Route/service mutations -> audit writer -> persistent history -> admin review exports
- Abuse path: Security-sensitive actions occur without immutable audit evidence or audit records become mutable/deletable.
- Current mitigations: Append-only audit expectations, audit endpoint authorization, export/audit workflow assertions.
- Automated evidence: testing/security suite 06-audit-logging, backend/tests/test_security_remediation.py, tests/e2e/audit-approval-history.spec.ts
- Owner: Sparse ownership; current git history indicates a single primary maintainer.
- Residual gap: Operational log retention, backup, and investigator access controls still require manual evidence outside the repo.

### TM-07 — Dependency and supply-chain integrity

- Trust boundary: Package manifests -> local build/test runtime -> Databricks deployment bundle
- Abuse path: Critical CVEs or accidental drift in lockfiles introduce exploitable components into a PHI-adjacent system.
- Current mitigations: Dependency audit suite, pinned Python requirements, package-lock enforcement, manual repo verification commands.
- Automated evidence: testing/security suite 10-dependency-audit, npm audit, pip audit
- Owner: Sparse ownership; current git history indicates a single primary maintainer.
- Residual gap: Dependency review is still a point-in-time scan and must be rerun as packages or base images change.

### TM-08 — Operational performance for access, startup, catalog, and approvals

- Trust boundary: Browser startup -> API fan-out -> Databricks SQL connector -> SQL warehouse
- Abuse path: Slow requests hide broken workflows, encourage retries, and create unsafe operator workarounds during filing or approval windows.
- Current mitigations: k6 load lane, Databricks slow-log review, explicit hotspot targets for /api/health, /api/me/access, /api/dashboard, /api/catalog, /api/approvals/pending, and /api/config.
- Automated evidence: tests/load/, scripts/summarize_slow_logs.py, hosted Playwright logs
- Owner: Sparse ownership; current git history indicates a single primary maintainer.
- Residual gap: Performance thresholds must keep tightening as the Databricks deployment evolves; current evidence is operational, not preventative.

## How to use this document

- Use this threat list to drive missing automated tests before adding new features in these trust boundaries.
- Link new controls in `docs/security/control-threat-evidence-map.md` back to the relevant `TM-*` ids.
- Do not treat this file as a substitute for incident response, access review, vendor review, or risk-acceptance records.
