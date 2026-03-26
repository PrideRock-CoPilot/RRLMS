# Security Concerns & AuthZ Change Plan

Breadcrumbs: docs > security > security concerns authz change plan 2026 03 25

## Purpose

Keep all current security + authZ concerns in one place, so we can:

1. Review them together.
2. Decide on the intended behavior for each threat scenario.
3. Plan a safe, phased set of code changes with regression-proof tests.

This doc is intended to be the “single source of truth” for authZ work until the plan is fully implemented and verified.

## Repository Threat Model Assumptions

- Deployment target is an **Azure Databricks App** (not a generic VM/container service).
- Request identity is derived from Databricks-style forwarded headers (`x-forwarded-*`) and optional local dev overrides.
- Data authorization is primarily enforced by:
  - backend route guards (`authenticated_actor`, `access_granted_actor`, `actor_with_role`)
  - service-layer authorization helpers
  - (in Databricks mode) SQL identity/RLS behavior depending on `RRLMS_SQL_AUTH_MODE`

## In-Scope Surfaces

### Authentication inputs

- `backend/app/lib/auth_identity.py`
- `backend/app/services/authorization_resolution.py`

### Authorization enforcement points

- `backend/app/api/route_context.py`
- `backend/app/services/authorization_service.py`

### Token / link-based flows

- Review-link resolve/consume:
  - `backend/app/api/review_routes.py`
  - `backend/app/services/review_link_service.py`
  - token/assignment SQL queries:
    - `backend/app/sql/queries/approval_runtime/select_review_link_by_token_hash.sql`
    - `backend/app/sql/queries/approval_runtime/select_approval_assignment_by_id.sql`

### Sensitive read + export/download paths (baseline)

- `/api/health` (runtime readiness gate)
- `/api/me/access` (public-ish access snapshot)
- Admin-only surfaces:
  - audit log, approval history, exports

## Current State: Verified Controls

Verification run (2026-03-25) included:

- `python -m unittest discover backend/tests -v` (91 tests, all passed)

Confirmed-by-tests (from `backend/tests/test_security_remediation.py`):

- Anonymous requests remain fail-closed for protected surfaces.
- Admin surfaces reject non-admin callers.
- Export download is owner-or-admin restricted.
- Unsafe URL-like inputs are rejected on submission creation.
- Unsafe image/logo URLs in email templates are rejected.
- Analytics export formats are restricted.
- Tabular export neutralizes spreadsheet formula prefixes.

## Known Remediation Reference (Historical)

There is an earlier security control review document:
`docs/security/security-control-review-2026-03-18.md`

That document indicates a remediation wave landed by 2026-03-19 for several items (authZ route failures, forwarded-token fallback behavior, HTML preview risks, export format restrictions, etc.).

This new doc focuses on **remaining / newly observed** concerns in the current code state.

## Current Open Concerns

### 1) Review-links are validated as “token is valid”, but not bound to the intended actor

**Severity:** High (confidentiality + integrity risk via stolen token usage)

#### Evidence / Current Behavior

- The review-link endpoints require only that the caller is an authenticated Databricks user:
  - `backend/app/api/review_routes.py`
    - `GET /api/review-links/{token}` uses `context.authenticated_actor(request)`
    - `POST /api/review-links/{token}/consume` uses `context.authenticated_actor(request)`
- The service validates token existence/expiry/revocation, then loads the approval assignment:
  - `backend/app/services/review_link_service.py`
    - `resolve_token()`: token -> `approval_assignment_id` -> `get_approval_assignment(assignment_id, user_token=actor.user_token)`
    - `consume_token()`: resolves and updates consumption metadata
- The token lookup SQL does not scope by actor identity; it scopes only by token hash:
  - `backend/app/sql/queries/approval_runtime/select_review_link_by_token_hash.sql`
- The assignment lookup SQL scopes only by assignment id:
  - `backend/app/sql/queries/approval_runtime/select_approval_assignment_by_id.sql`

#### Threat Scenario

1. An attacker obtains a review-link URL/token (stolen from email, copied, logged, leaked).
2. Any other authenticated user can hit:
   - `/api/review-links/{token}`
   - `/api/review-links/{token}/consume`
3. Because there is no explicit binding between token usage and the intended assignee/actor, the attacker can validate/resolve a token and potentially view sensitive approval context (depending on what the UI renders and what subsequent endpoints allow).

#### Why Databricks Deployment Doesn’t Fully Solve It

Even if forwarded headers are trustworthy at the Databricks edge, the token itself is still a bearer credential. Without token-to-actor binding (or an explicit access-granted check), possession of the token is sufficient.

#### Proposed Fix

Implement one or both:

1. **Token-to-assignee binding check** inside `ReviewLinkService.resolve_token/consume_token`
   - After the assignment is loaded, compare caller identity to the assignment’s intended assignee fields.
   - Fail closed with `404` on mismatch.
2. **Harden route guard** by requiring `context.access_granted_actor(request)` (instead of `authenticated_actor`) if review links must not bypass agreement/access-granted.

#### Compatibility Decision (Confirmed)

This app must be **closed-by-default**: requests are denied unless the caller is explicitly authorized for the app itself (`access_granted=true` via `/api/me/access`).

For review links:

- resolve/consume requires `access_granted`
- invalid/revoked/expired/mismatched tokens behave like “not found” (404-style UX)

#### Regression Tests Needed

- Add a test that:
  1. issues a review link for actor A (or simulates token record + assignment record)
  2. calls `/api/review-links/{token}` with actor B’s headers
  3. asserts `403` (or `404`, depending on desired info leakage behavior)

### 2) Review-links currently don’t appear in the existing security remediation test suite

**Severity:** Medium (coverage gap)

`backend/tests/test_security_remediation.py` covers many security cases, but there are currently no review-link misuse tests. That means the bearer-token scenario above was not enforced by CI.

#### Proposed Fix (Coverage Gap)

Add targeted unit tests for:

- token stolen / wrong actor usage
- token expiry/revocation behavior remains unchanged
- (if applicable) behavior when `access_granted=false`

## Change Plan (Phased to Reduce Breakage)

### Phase 0: Confirm intended UX + threat policy (no code changes)

Decision points to resolve before implementation:

- Should review links be usable by authenticated users who are not `access_granted` yet?
- If “no”, we update route guards to `access_granted_actor`.
- If “yes”, we implement token-to-assignee binding and keep route guards as-is.

### Phase 1: Implement token-to-assignee binding (code)

Scope:

- `backend/app/services/review_link_service.py`
- Optionally adjust:
  - `backend/app/services/review_link_service.py` validation behavior to fail closed on identity mismatch.

Guardrails:

- Do not change token issuance format.
- Do not change assignment/action endpoints.
- Keep expiry/revocation/consumption behavior intact.

### Phase 2: Enforce `access_granted` for review links (code)

Scope:

- `backend/app/api/review_routes.py`

### Phase 3: Add tests (code)

Scope:

- `backend/tests/`:
  - add tests for review-link wrong-actor usage
  - add tests for `access_granted=false` behavior (based on Phase 0)

### Phase 4: Verify (non-negotiable)

Run:

- `npm run build`
- `python -m unittest discover backend/tests -v`
- (optional but recommended) targeted e2e smoke if the CI suite is heavy:
  - Playwright tests most relevant to approval flow / shell navigation

## Open Questions / What I Need From You

- None for the token/authZ policy. Remaining work is implementation verification and regression testing.

## Reference Index (Quick Jump)

- `backend/app/api/review_routes.py`
- `backend/app/services/review_link_service.py`
- `backend/app/sql/queries/approval_runtime/select_review_link_by_token_hash.sql`
- `backend/app/sql/queries/approval_runtime/select_approval_assignment_by_id.sql`
- `backend/tests/test_security_remediation.py`
