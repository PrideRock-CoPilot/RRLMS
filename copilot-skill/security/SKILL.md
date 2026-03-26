---
name: security
description: Security review and hardening guidance for RRLMS authorization, Databricks trust boundaries, export safety, logging, audit integrity, and dependency posture. Use when reviewing auth or authz, review links, data exposure, secrets handling, hosted security checks, threat evidence, or production safety controls.
---

# Security

Use this skill to run a repo-grounded security pass for a Databricks-hosted application with regulated workflow data.

## Review Focus

- Treat Databricks-managed identity as the only trusted user identity source.
- Treat missing forwarded identity as fail-closed for user-facing routes.
- Treat review links as context grants, not authentication bypasses.
- Treat audit, exports, approval history, and configuration as high-sensitivity surfaces.
- Treat production startup as read-only and operator-safe.

## Read First

- `AGENTS.md`
- `AZURE_DATABRICKS_ENVIRONMENT.md`
- `docs/security/security-control-review-2026-03-18.md`
- `docs/security/repo-threat-model.md`
- `docs/security/control-threat-evidence-map.md`
- `testing/security/README.md`

## Core File Map

- `backend/app/lib/auth.py`
- `backend/app/lib/auth_identity.py`
- `backend/app/api/`
- `backend/app/services/authorization_service.py`
- `backend/app/services/authorization_access.py`
- `backend/app/services/review_link_service.py`
- `backend/app/services/notification_service.py`
- `backend/app/lib/url_validation.py`
- `backend/app/lib/tabular_exports.py`
- `testing/security/`
- `tests/databricks-e2e/`
- `backend/tests/test_security_remediation.py`
- `backend/tests/test_review_links_authz.py`

## Workflow

1. Identify the trust boundary first.
   Browser to Databricks edge, forwarded identity to route handling, route to service, service to repository, export generation, review-link handling, or background automation.
2. Trace the request from entry point to persistence.
   Confirm where identity is resolved, where access is enforced, and where audit evidence is written.
3. Check the RRLMS invariants.
   Protected routes require authenticated Databricks user context or an explicit internal app actor.
   App-local sign-in, permissive fallback actors, and hidden UI-only authorization do not count as controls.
   Export and URL-bearing paths must validate inputs and sanitize outputs.
   High-impact mutations must preserve durable audit evidence.
4. Run the smallest verification set that can prove the claim.
   Start with targeted backend tests and the local security runner before escalating to hosted checks.
5. Report findings in exploit language.
   State the boundary, evidence, abuse path, impact, fix, and verification gap.

## Default Verification

- `npm run build`
- `npm run check:python`
- `python -m unittest discover backend/tests -v`
- `npm run testing:security:list`
- `npm run testing:security:cli`

Use these when the change touches hosted auth, headers, or route exposure:

- `npm run certify:local`
- `npm run certify:hosted`

## Output Format

- Severity: `blocker`, `high`, `medium`, or `low`
- Boundary: what trust boundary failed or was preserved
- Evidence: exact files, routes, tests, or commands
- Abuse path: how the failure would be used in practice
- Required action: the smallest safe fix
- Verification gap: what still needs hosted or operational confirmation

## Use With Other Skills

- Use `databricks` when the issue depends on forwarded headers, app resources, OAuth wiring, or SQL auth mode.
- Use `db` when a data leak or audit gap depends on schema, query shape, or ownership rules.
- Use `go-live-readiness` when converting findings into a release gate.
- Use the installed `security-best-practices`, `security-threat-model`, and `security-ownership-map` skills when you need broader AppSec analysis beyond this repo-specific workflow.
