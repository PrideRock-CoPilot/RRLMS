# RRLMS Control / Threat / Evidence Map

This is the primary technical control map for the certification program.

- It links control families to concrete threat ids from `docs/security/repo-threat-model.md`.
- It names the automated suites or commands that generate evidence.
- It separates technical evidence from manual evidence still required for HIPAA, SOC 2, and internal review.
- Ownership is intentionally conservative because the current repo history shows sparse concentrated ownership.

| Framework / Control | Threat IDs | Automated suites / commands | Required evidence artifacts | Owner signal | Manual evidence still required |
|---|---|---|---|---|---|
| HIPAA `164.312(a)(1)` / SOC 2 `CC6.2` / `CC6.3` access control | `TM-01`, `TM-02` | `python -m unittest backend.tests.test_security_remediation backend.tests.test_review_links_authz backend.tests.test_auth_identity backend.tests.test_authorization_access -v`; `node testing/security/run.mjs --environment local --lane policy`; `npx playwright test tests/e2e/shell-navigation.spec.ts tests/e2e/submission-workflow.spec.ts` | backend unittest log, security-runner summary/report, workflow screenshots, Playwright report | Sparse; single primary maintainer signal | periodic access review, role assignment approval records, incident handling procedures |
| HIPAA `164.312(b)` / SOC 2 `CC7.2` audit controls | `TM-03`, `TM-06` | `node testing/security/run.mjs --environment local --lane policy`; `npx playwright test tests/e2e/audit-approval-history.spec.ts tests/e2e/admin-config.spec.ts` | security-runner report, audit/history screenshots, Playwright artifacts | Sparse; single primary maintainer signal | retention settings, log review cadence, investigator access procedures |
| HIPAA `164.514(b)` minimum necessary / GDPR Article 5 | `TM-01`, `TM-04` | `python -m unittest backend.tests.test_security_remediation -v`; `node testing/security/run.mjs --environment local --lane policy` | backend policy log, security-runner response-shape evidence | Sparse; single primary maintainer signal | data classification, retention, and disposal procedures |
| OWASP A05 / NIST `SC-8` / HIPAA `164.312(e)(1)` transport and headers | `TM-05` | `node testing/security/run.mjs --environment both --lane edge`; `npx playwright test --config playwright.databricks.config.ts` | hosted screenshots, hosted Playwright report, security-runner edge report | Sparse; single primary maintainer signal | CDN / Databricks environment configuration review, certificate lifecycle records |
| OWASP A03 input validation / NIST `SI-10` | `TM-01`, `TM-04` | `node testing/security/run.mjs --environment local --suite 04-input-validation`; `python -m unittest backend.tests.test_security_remediation -v` | validation report, backend test log | Sparse; single primary maintainer signal | secure coding review and fix approval records |
| OWASP A06 / SOC 2 `CC7.1` dependency hygiene | `TM-07` | `node testing/security/run.mjs --suite 10-dependency-audit`; `npm audit`; `pip audit` | dependency audit log, security-runner dependency report | Sparse; single primary maintainer signal | patch triage decisions, exception approvals, vendor review records |
| Performance / operational resilience for startup and workflow hotspots | `TM-08` | `npm run load:smoke`; `python scripts/summarize_slow_logs.py --input <logfile> --output-dir <dir>`; hosted Playwright workflow run | k6 output, slow-log summary, hosted screenshots | Sparse; single primary maintainer signal | capacity planning, warehouse sizing, alert routing, incident communication |

## Ownership note

The owner column is intentionally phrased as a signal, not an authority list. Until explicit repo ownership is committed and kept current, control families should be treated as operationally high risk.

## Evidence retention note

Retain the generated `artifact-manifest.json`, HTML reports, JSON summaries, screenshots, and relevant raw logs with the release or audit work item they support. These artifacts support technical evidence only; they do not replace administrative HIPAA or SOC 2 records.
