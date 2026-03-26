# RRLMS Security Suite Compliance Mapping

This document maps the reusable security suites to broader control families.

- It describes which technical control families the suite can produce evidence for.
- It does not claim that the suite alone satisfies HIPAA, SOC 2, or any other framework.
- The primary control-to-threat-to-owner map lives in `docs/security/control-threat-evidence-map.md`.

## Suite-to-control overview

| Suite | Lane | Environment | Main control families |
|---|---|---|---|
| `01-auth-authz` | policy | local | HIPAA `164.312(a)(1)`, HIPAA `164.312(d)`, SOC 2 `CC6.2`, `CC6.3`, OWASP A07 |
| `02-api-headers` | edge | both | OWASP A05, NIST `SC-8`, SOC 2 `CC6.6` |
| `03-access-control` | policy | local | HIPAA `164.312(a)(1)`, SOC 2 `CC6.3`, OWASP A01 |
| `04-input-validation` | policy | local | OWASP A03, NIST `SI-10`, HIPAA `164.306(a)(1)` |
| `05-data-protection` | policy | local | HIPAA `164.514(b)`, GDPR Articles 5 and 25, SOC 2 `CC6.7` |
| `06-audit-logging` | policy | local | HIPAA `164.312(b)`, SOC 2 `CC7.2`, NIST `AU-2`, `AU-3`, `AU-9` |
| `07-session-security` | edge | both | OWASP A07, SOC 2 `CC6.2`, NIST `IA-5` |
| `08-error-handling` | edge | both | OWASP A05, NIST `SI-11`, SOC 2 `CC6.6` |
| `09-transport-security` | edge | both | HIPAA `164.312(e)(1)`, NIST `SC-8`, SOC 2 `CC6.7` |
| `10-dependency-audit` | dependency | local | OWASP A06, NIST `SI-2`, `RA-5`, SOC 2 `CC7.1` |

## Technical evidence vs manual evidence

| Category | Automated evidence from this repo | Manual / process evidence still required |
|---|---|---|
| Access control | route authZ tests, review-link authZ tests, role-based workflow runs | access reviews, approvals for role grants, incident response records |
| Audit controls | append-only audit checks, audit-log workflow screenshots | retention schedules, investigator procedures, backup controls |
| Transport security | header checks, hosted Databricks route review | environment configuration review, certificate lifecycle management |
| Dependency hygiene | dependency audits and lockfile checks | patch triage decisions, exception approvals, vendor risk review |
| Performance / resilience | k6 runs and slow-log summaries | capacity planning, on-call routing, operational alerting |

## Evidence retention

Retain these artifacts with the release, ticket, or audit work item they support:

- `artifact-manifest.json`
- `summary.json`
- `report.html`
- raw logs (`events.ndjson`, backend test logs, Playwright logs, k6 output)
- screenshots and Playwright reports

## Recommended usage

1. Use `npm run certify:local` for deterministic local evidence across policy, workflow, and performance lanes.
2. Use `npm run certify:hosted` for real Databricks sign-in and deployment-surface evidence.
3. Link the resulting artifact manifest back to `docs/security/control-threat-evidence-map.md` and the relevant audit work item.
