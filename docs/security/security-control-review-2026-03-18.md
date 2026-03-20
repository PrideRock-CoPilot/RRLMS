# Security Control Review

Breadcrumbs: docs > security > security control review 2026 03 18

## Purpose

Describe the security control review 2026 03 18 contract and maintenance guidance for this repository area.


Date: 2026-03-18

Scope:
- Backend API authorization and trust boundaries
- Databricks identity handling and fallback behavior
- Data export and download flows
- Frontend content rendering and stored-content attack surface
- Configuration, local launcher posture, and dependency risk

Method:
- Manual code review of backend, frontend, config, and deployment files
- Route inventory and authorization trace-through from router to repository
- Dependency audits for Node and Python
- Targeted secret-pattern search and config review

Executed checks:
- `npm audit --omit=dev --json`
  - Result: 0 production dependency vulnerabilities
- `npm audit --json`
  - Result: 1 moderate dev dependency issue in `vite`, fixed in `6.4.1`
- `e:/RRLMS/.venv/Scripts/python.exe -m pip check`
  - Result: no broken requirements
- `e:/RRLMS/.venv/Scripts/python.exe -m pip_audit`
  - Result: 1 known vulnerability in `starlette 0.47.3`, fixed in `0.49.1` (`CVE-2025-62727`)
- Targeted secret-pattern search across repo files
  - Result: no hardcoded credentials found in reviewed files
- GitHub secret scanning API
  - Result: unavailable because GitHub Advanced Security is not enabled for this repository

## Executive Summary

This review found multiple server-side authorization failures that are more serious than the dependency posture.

The primary problem is not SQL injection or package hygiene. The primary problem is that several sensitive read endpoints are public or effectively app-authorized, while a second set of endpoints resolves the caller identity but does not enforce minimum role or `access_granted` before returning or mutating regulated data.

The most serious issues are:
- unauthenticated access to audit and approval-history endpoints
- public or weakly protected access to submissions, report editor detail, analytics, and email templates
- fallback to app mode with default admin role when no forwarded user token is present
- stored-content XSS in the email template preview path

The findings below describe the pre-remediation state observed on 2026-03-18. See the addendum below for the implementation status after the remediation wave landed on 2026-03-19.

## Remediation Status Addendum

Date: 2026-03-19

Status:
- Implemented fail-closed request identity handling with explicit `user`, `anonymous`, and internal-only `app` modes. Missing forwarded Databricks identity now leaves protected routes closed by default instead of falling back to app/admin behavior.
- Applied backend authentication, `access_granted`, and minimum-role checks to protected routes including catalog, submissions, analytics, audit, approval-history, config, and email-template endpoints.
- Threaded `actor.user_token` through protected read paths so Databricks user authorization is used for user-facing reads instead of app-level fallback access.
- Centralized submission visibility checks and reused them across submission list/detail, pending approvals, and task/artifact/comment/archive mutations.
- Bound analytics export downloads to a stable owner field (`requested_by_actor_email`) and enforced owner-or-admin download authorization.
- Restricted analytics exports to `csv`, `xlsx`, and `pdf`; removed the HTML export path; and neutralized spreadsheet-formula prefixes in CSV/XLSX output.
- Replaced email-template preview HTML injection with React-based preview rendering and centralized URL validation for artifacts, storage links, and template image/button URLs.
- Updated the frontend shell so protected navigation and route content stay hidden until `/api/me/access` resolves. Anonymous and no-access sessions now see the closed-by-default access view instead of partial protected UI.
- Switched local and E2E bootstrap configuration to explicit `RRLMS_SYSTEM_ACTOR_*` settings instead of request-time default-actor fallback.
- Reduced notification delivery logging so production logs no longer include recipients or subject lines.

Verification completed on 2026-03-19:
- `npm run build`
- `python -m compileall backend/app`
- `python -m unittest discover backend/tests -v`
- `npx playwright test tests/e2e/shell-navigation.spec.ts tests/e2e/audit-approval-history.spec.ts tests/e2e/email-templates.spec.ts --reporter=line`

## Findings

### 1. Critical: Audit and approval-history endpoints are unauthenticated

Evidence:
- `backend/app/api/router.py:422` `@router.get("/audit")`
- `backend/app/api/router.py:426` `@router.get("/audit/export")`
- `backend/app/api/router.py:444` `@router.get("/audit/stats")`
- `backend/app/api/router.py:448` `@router.get("/approval-history")`
- `backend/app/api/router.py:452` `@router.get("/approval-history/export")`

Why this matters:
- These routes do not resolve an actor and do not call `require_admin`.
- They expose audit events, approval history, and export downloads without any server-side authentication or authorization gate.

Impact:
- Direct disclosure of compliance-sensitive operational history
- Unrestricted export of audit and approval data

Required action:
- Require actor resolution on all five routes
- Enforce admin-only access at the router boundary
- Add tests that assert anonymous and non-admin callers receive `403`

### 2. Critical: Core data read endpoints bypass server-side authorization and Databricks user authorization

Evidence in public routes:
- `backend/app/api/router.py:45` `@router.get("/catalog")`
- `backend/app/api/router.py:49` `@router.get("/catalog/{report_id}")`
- `backend/app/api/router.py:56` `@router.get("/catalog/{report_id}/editor")`
- `backend/app/api/router.py:123` `@router.get("/submissions")`
- `backend/app/api/router.py:145` `@router.get("/submissions/{submission_id}")`
- `backend/app/api/router.py:543` `@router.get("/email-templates")`

Evidence in repositories and services:
- `backend/app/services/submission_service.py:98` `def list_submissions`
- `backend/app/services/submission_service.py:99` `self.repository.list_submissions(filters)`
- `backend/app/services/submission_service.py:102` `def get_submission_detail`
- `backend/app/services/submission_service.py:103` `self.repository.get_submission_detail(submission_id)`
- `backend/app/repositories/submissions.py:12` `def list_submissions`
- `backend/app/repositories/submissions.py:84` `def get_submission_detail`
- `backend/app/repositories/reports.py:51` `def list_reports`
- `backend/app/repositories/reports.py:68` `def get_report_editor`

Why this matters:
- These read paths do not resolve the caller or pass a `user_token` into repository reads.
- In Databricks mode, that means they operate with app-level database access rather than user-scoped access.
- The frontend access gate is not a security control. Direct API callers can bypass it.

Impact:
- Exposure of submission records, report definitions, report editor metadata, and email templates without server enforcement
- Unity Catalog user authorization is bypassed on these routes because reads run with app credentials

Required action:
- Require actor resolution for sensitive read routes
- Enforce `access_granted` and minimum-role checks server-side
- Pass `actor.user_token` for user-authorized reads where Databricks user authorization is intended
- Add role-aware filtering in service or repository layers, not just in the UI

### 3. Critical: Several mutation endpoints resolve identity but do not enforce minimum role before changing data

Evidence in routes:
- `backend/app/api/router.py:101` `@router.post("/catalog/{report_id}/submissions")`
- `backend/app/api/router.py:182` `@router.post("/submissions/{submission_id}/tasks")`
- `backend/app/api/router.py:216` `@router.post("/submissions/{submission_id}/artifacts")`
- `backend/app/api/router.py:244` `@router.post("/submissions/{submission_id}/comments")`

Evidence in services:
- `backend/app/services/submission_service.py:191` `def add_submission_task`
- `backend/app/services/submission_service.py:227` `def add_submission_artifact`
- `backend/app/services/submission_service.py:245` `def add_submission_comment`
- `backend/app/services/submission_service.py:254` `def start_submission`

Why this matters:
- These handlers resolve an actor, but the service methods shown above do not call authorization guards before mutating data.
- By contrast, approval and submission-state actions do call authorization helpers later in the file.

Impact:
- Any authenticated caller who can reach these APIs may be able to create submissions or modify task, artifact, and comment state even without the intended role assignment
- In mixed environments this becomes a privilege-escalation path

Required action:
- Add explicit server-side minimum-role checks for create and mutation flows
- Block callers with `access_granted == False` regardless of UI state
- Add negative tests for requester/no-access actors

### 4. Critical: Missing forwarded user token drops the app into admin-capable fallback mode

Evidence:
- `backend/app/config.py:83` `default_actor_role=os.getenv("RRLMS_DEFAULT_ACTOR_ROLE", "ADMIN")`
- `backend/app/lib/auth.py:171` `auth_mode = "user" if user_token else "app"`
- `backend/app/services/authorization_service.py:157` `def _fallback_role`
- `backend/app/services/authorization_service.py:173` `source="default-app"`

Why this matters:
- If the forwarded access token is absent, the request is treated as `app` mode.
- In that path the fallback role is derived from `RRLMS_DEFAULT_ACTOR_ROLE`, which defaults to `ADMIN`.
- The fallback role is granted wildcard scope and `access_granted=True`.

Impact:
- A proxy or deployment misconfiguration can silently convert missing user identity into privileged app identity
- Local or direct requests that bypass the Databricks reverse proxy can land in an admin-capable context

Required action:
- Change the default actor role to the most restrictive role
- Reject requests that are expected to be user-authorized when the forwarded token is missing
- Separate trusted app-to-app endpoints from user-facing endpoints instead of overloading one fallback path

### 5. Critical: Email template preview path is vulnerable to stored XSS

Evidence:
- `src/app/components/EmailTemplateDesigner.tsx:325` `const generateHTML = (useDefaultValues = false) => {`
- `src/app/components/EmailTemplateDesigner.tsx:1402` `dangerouslySetInnerHTML={{ __html: generateHTML(true) }}`

Why this matters:
- Template fields and block content are concatenated directly into HTML strings.
- The preview modal renders that HTML with `dangerouslySetInnerHTML`.
- There is no HTML escaping or sanitization before render.

Impact:
- A malicious or compromised template can execute JavaScript in an admin browser during preview
- This is a stored XSS path if template content is persisted and later reopened

Required action:
- Stop rendering raw generated HTML directly in the browser unless it is sanitized
- Escape all text content and validate/sanitize URLs before inserting into `href` and `src`
- Prefer rendering preview blocks as React elements instead of generating raw HTML

### 6. High: Export generation does not sanitize user-controlled content

Evidence:
- `backend/app/services/analytics_service.py:500` `def _build_html_export`
- `backend/app/lib/tabular_exports.py:302` `def _stringify_cell(value: object) -> str:`
- `backend/app/schemas/requests.py:197` `class AnalyticsExportRequest`
- `backend/app/schemas/requests.py:199` `format: str`

Why this matters:
- Analytics HTML export writes raw values directly into `<td>` and `<th>` elements without escaping.
- CSV/XLSX export helpers stringify raw cell values without neutralizing spreadsheet formula prefixes such as `=`, `+`, `-`, and `@`.
- `AnalyticsExportRequest.format` is a free-form string, so unsupported values fall into the HTML-export branch instead of being rejected.

Impact:
- HTML export can embed user-controlled markup in a downloaded browser-rendered artifact
- CSV exports can trigger formula injection when opened in spreadsheet software

Required action:
- Restrict export format to an allowlist at request-model and service layers
- HTML-escape all exported cell content in HTML exports
- Neutralize formula-leading cell values for CSV and spreadsheet outputs

### 7. High: Export download access is not bound to the job owner or admin role

Evidence:
- `backend/app/services/authorization_service.py:98` `def ensure_export_access`
- `backend/app/services/analytics_service.py:191` `def create_export`
- `backend/app/services/analytics_service.py:215` `"requested_by": actor.actor_name`
- `backend/app/services/analytics_service.py:264` `def get_export_download`
- `backend/app/repositories/admin.py:514` `def create_export_job`
- `backend/app/repositories/admin.py:522` `"requested_by": payload.get("requested_by") or actor.actor_name`

Why this matters:
- Download authorization only checks that the caller has generic export access.
- The code does not verify that the caller created the export job or is an admin.
- Ownership is stored as display name, not a stable unique principal.

Impact:
- Any export-capable actor can fetch another actor's export if the job ID becomes known
- Ownership collisions are possible when names are duplicated or changed

Required action:
- Bind export jobs to stable actor identifiers such as email or workspace principal ID
- Require owner match or admin role on download
- Avoid using display name as an authorization attribute

### 8. Medium: URL-like input fields are not validated and at least one is opened directly in the browser

Evidence:
- `backend/app/schemas/requests.py:59` `artifact_url: str | None = None`
- `backend/app/schemas/requests.py:80` `artifact_url: str`
- `src/app/pages/SubmissionDetail.tsx:1019` `window.open(artifact.artifact_url, "_blank", "noopener,noreferrer")`

Why this matters:
- Request models treat URL-like fields as free-form strings.
- The UI later opens stored artifact URLs directly.

Impact:
- Malicious `javascript:` or similarly unsafe schemes can be stored and then executed or abused when clicked
- The same pattern affects other URL-bearing fields in template payloads

Required action:
- Validate URL-like fields with an allowlist of schemes and hosts where appropriate
- Reject unsafe protocols at the API boundary
- Sanitize or normalize stored links before rendering or opening them

### 9. Medium: Notification delivery logs still disclose recipients and subject lines

Evidence:
- `backend/app/services/notification_service.py:107` `LOGGER.info(message)`

Why this matters:
- The log message includes notification recipients and subject text.
- In regulated environments that may still reveal sensitive user, workflow, or report metadata.

Impact:
- Potential PII or operational-data exposure in shared log storage

Required action:
- Reduce log detail for production sinks
- Define and document retention and access policy for notification logs

### 10. Medium: Local launcher intentionally disables user auth, enables dev seed, and grants admin

Evidence:
- `start-local-testing.bat:28` sets `RRLMS_ENABLE_DEV_SEED=true`, `RRLMS_USE_DATABRICKS_USER_AUTH=false`, and `RRLMS_DEFAULT_ACTOR_ROLE=ADMIN`

Why this matters:
- This is appropriate for local testing, but it creates a very different security posture from production.
- If reused in a shared environment, it would start the application in a permissive local-admin mode.

Impact:
- Environment drift and accidental insecure deployment

Required action:
- Keep this launcher explicitly local-only
- Document that it must never be used in shared, staging, or production environments

### 11. Medium: Dependency vulnerabilities require follow-up even though runtime Node deps are otherwise clean

Evidence:
- `package.json` pins `vite` to `6.3.5`
- `pip_audit` reported `starlette 0.47.3` vulnerable to `CVE-2025-62727`, fixed in `0.49.1`
- `npm audit --json` reported a moderate Vite advisory set affecting `6.3.5`, with `6.4.1` available

Why this matters:
- The Node production dependency tree is otherwise clean, but the dev toolchain still matters for workstation and CI integrity.
- The Python runtime includes a known vulnerable Starlette version.

Required action:
- Upgrade `vite` to at least `6.4.1`
- Upgrade `starlette` transitively by moving to a FastAPI-compatible version that resolves `CVE-2025-62727`

## Positive Controls Verified

- Parameterized query execution is in place for data values in the repository layer.
  - Evidence: `backend/app/repositories/base.py:139`, `backend/app/repositories/base.py:147`, `backend/app/repositories/base.py:159`, `backend/app/repositories/base.py:341`, `backend/app/repositories/base.py:353`
- The Databricks SQL connector version is guarded to keep native parameter binding support.
  - Evidence: `backend/app/repositories/base.py:80`
- Request models use `extra="forbid"`, which blocks unexpected fields at the API boundary.
  - Evidence: `backend/app/schemas/requests.py:7`
- Most admin mutation routes correctly resolve the actor and call `require_admin`.
  - Evidence: `backend/app/api/router.py:296` onward
- Export file builders escape XML content for XLSX generation.
  - Evidence: `backend/app/lib/tabular_exports.py:105`, `backend/app/lib/tabular_exports.py:219`

## Overall Risk Position

Current state: high risk.

Reasoning:
- Authorization is inconsistent and often absent at the backend boundary.
- Databricks user authorization is not applied consistently to data reads.
- A missing forwarded token can become an admin-capable fallback.
- Stored-content rendering paths allow browser-executable payloads.

The dependency posture is manageable. The authorization model is not.

## Remediation Order

1. Lock down `/audit`, `/audit/export`, `/audit/stats`, `/approval-history`, and `/approval-history/export` with admin checks.
2. Add server-side access enforcement for all submission, catalog editor, analytics, and email-template read paths.
3. Require explicit minimum roles on submission creation and task/artifact/comment mutation endpoints.
4. Remove admin default fallback for missing user tokens and fail closed when user auth is expected.
5. Eliminate raw HTML preview rendering or sanitize it thoroughly.
6. Sanitize export content and restrict analytics export formats with an allowlist.
7. Bind export downloads to stable ownership or admin role.
8. Validate URL-like fields and reject unsafe schemes.
9. Patch `vite` and `starlette`.
10. Tighten production logging and clearly isolate the local admin launcher from shared environments.

## Review Boundaries

This review did not include:
- live DAST against a running Databricks deployment
- infrastructure IAM review outside the repo
- reverse-proxy header validation at the platform edge
- penetration testing of third-party services

Those areas still matter, but the codebase itself already contains enough server-side authorization issues to require immediate remediation.
