# RRLMS Security Certification Viewer

`testing/security` is now a manual viewer and report console on top of a shared runner.

- The browser UI is for manual audit review and selective reruns.
- The shared runner and certification-pack commands are the source of truth for reproducible evidence.
- The generated artifacts support HIPAA, SOC 2, OWASP, NIST, GDPR, and related internal reviews. They do not, by themselves, certify administrative or organizational controls.

## Commands

```sh
# Manual viewer
npm run testing:security

# Shared CLI runner
node testing/security/run.mjs --list
node testing/security/run.mjs --environment local --lane policy --base-url http://localhost:3001

# Certification packs
npm run certify:local
npm run certify:hosted
```

## What changed

### Shared runner

The suite execution logic now lives in reusable modules:

- `testing/security/runner.mjs` — loads suites, applies metadata, runs filtered tests, writes evidence packs
- `testing/security/metadata.mjs` — environment / lane / evidence-kind / prerequisite metadata
- `testing/security/report-html.mjs` — standalone HTML evidence report rendering
- `testing/security/run.mjs` — CLI entry point
- `testing/security/server.mjs` — manual viewer API built on the same runner

### Evidence pack format

Each CLI or viewer run writes a timestamped evidence folder under:

```text
output/security-certification/security-runner/<timestamp>-<label>/
```

Artifacts:

- `summary.json`
- `events.ndjson`
- `report.html`
- `artifact-manifest.json`

`artifact-manifest.json` records the run timestamp, target environment, selected suites, summary status, artifact paths, and unresolved manual checks.

## Metadata model

Every suite and test now carries:

- `environment` — `local`, `hosted`, or `both`
- `lane` — `policy`, `edge`, `workflow`, `dependency`, or `performance`
- `evidence_kind` — response/header/audit/dependency/transport evidence category
- `prerequisites` — conditions needed before the suite is meaningful

List the full catalog:

```sh
node testing/security/run.mjs --list
```

## Certification lanes

### Policy lane

Primary evidence:

- backend regression tests in `backend/tests/`
- security suites `01`, `03`, `04`, `05`, `06`

### Edge lane

Primary evidence:

- security suites `02`, `07`, `08`, `09`
- hosted Databricks Playwright route review

### Workflow lane

Primary evidence:

- local Playwright workflow specs in `tests/e2e/`
- hosted Databricks Playwright screenshots in `tests/databricks-e2e/`

### Dependency lane

Primary evidence:

- security suite `10`
- `npm audit` / `pip audit`

### Performance lane

Primary evidence:

- `tests/load/`
- `scripts/summarize_slow_logs.py`
- Databricks slow-request review for `/api/health`, `/api/me/access`, `/api/dashboard`, `/api/catalog`, `/api/approvals/pending`, and `/api/config`

## Hosted vs local

- Local deterministic coverage owns role-spoofed policy and workflow validation.
- Hosted coverage owns real Databricks sign-in, protected shell rendering, refresh persistence, transport posture, and deployment-specific screenshots.
- Do not use forwarded-header spoofing as hosted evidence.

## Related docs

- `docs/security/repo-threat-model.md`
- `docs/security/security-ownership-map.md`
- `docs/security/control-threat-evidence-map.md`
- `docs/testing/workflow-certification-inventory.md`
- `testing/security/docs/compliance-mapping.md`
