/**
 * Suite 01 — Authentication & Authorization
 *
 * Compliance: HIPAA § 164.312(a)(1) Access Control, § 164.312(d) Person Authentication
 *             SOC 2 CC6.2 (Prior to granting logical access), CC6.3 (Role-based access)
 *             OWASP A07:2021 Identification and Authentication Failures
 *             NIST 800-53 AC-2, AC-3, IA-2, IA-5
 *
 * Tests that the application correctly rejects unauthenticated requests and
 * enforces the identity chain before any data is returned.
 */

import { safeFetch, expectStatus, bodyHasNone, pass, fail, warn } from './_shared.mjs';

export default {
  id: '01-auth-authz',
  name: 'Authentication & Authorization',
  description: 'Verifies that every protected endpoint rejects anonymous requests, that missing tokens result in anonymous identity (not leaked user identity), and that auth headers are not reflected in error bodies.',
  frameworks: ['HIPAA § 164.312(a)(1)', 'HIPAA § 164.312(d)', 'SOC 2 CC6.2', 'SOC 2 CC6.3', 'OWASP A07:2021', 'NIST AC-2', 'NIST IA-2'],
  tests: [

    {
      id: 'AUTH-001',
      name: 'GET /api/submissions rejected without auth headers',
      description: 'Confirms that an unauthenticated GET to the submission list endpoint returns 400 or 403, not 200. A 200 with data would mean PHI is accessible without identity verification.',
      severity: 'CRITICAL',
      frameworks: ['HIPAA § 164.312(a)(1)', 'SOC 2 CC6.2', 'OWASP A07:2021'],
      remediation: 'Ensure require_minimum_role / require_authenticated_user is called on every data endpoint. Never serve submission data to anonymous actors.',
      run: async (cfg) => {
        const { res, body } = await safeFetch(`${cfg.baseUrl}/api/submissions`, { headers: cfg.headers.anonymous });
        if (!res) return fail('Could not connect to server — ensure the app is running.', null, 'Start the backend: npm run api');
        if (expectStatus(res, 400, 401, 403)) return pass(`Correctly rejected with HTTP ${res.status}.`, `Status: ${res.status}`);
        return fail(`Expected 400/401/403 but received ${res.status}. Submission data may be exposed to anonymous users.`, `Status: ${res.status}, Body preview: ${JSON.stringify(body)?.slice(0, 200)}`);
      },
    },

    {
      id: 'AUTH-002',
      name: 'GET /api/config rejected without auth headers',
      description: 'Admin configuration endpoints contain system-level settings. Confirms they are inaccessible without authentication.',
      severity: 'CRITICAL',
      frameworks: ['HIPAA § 164.312(a)(1)', 'SOC 2 CC6.2', 'NIST AC-3'],
      remediation: 'Ensure actor_with_role(request, ROLE_ADMIN) is called on all /api/config endpoints.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/config`, { headers: cfg.headers.anonymous });
        if (!res) return fail('Could not connect to server.');
        if (expectStatus(res, 400, 401, 403)) return pass(`Correctly rejected with HTTP ${res.status}.`);
        return fail(`Expected 400/401/403 but received ${res.status}. Admin config exposed to anonymous users.`);
      },
    },

    {
      id: 'AUTH-003',
      name: 'GET /api/analytics rejected without auth headers',
      description: 'Analytics endpoints aggregate submission data. Confirms they are inaccessible without authentication.',
      severity: 'CRITICAL',
      frameworks: ['HIPAA § 164.312(a)(1)', 'SOC 2 CC6.2'],
      remediation: 'Confirm access control is applied on analytics endpoints.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/analytics`, { headers: cfg.headers.anonymous });
        if (!res) return fail('Could not connect to server.');
        if (expectStatus(res, 400, 401, 403, 404)) return pass(`Correctly rejected with HTTP ${res.status}.`);
        return fail(`Expected 400/401/403 but received ${res.status}.`);
      },
    },

    {
      id: 'AUTH-004',
      name: 'POST /api/config/dropdowns rejected without auth headers',
      description: 'Mutation endpoints that write system config must require authentication. Anonymous mutations could corrupt system state.',
      severity: 'CRITICAL',
      frameworks: ['HIPAA § 164.312(a)(1)', 'SOC 2 CC6.3', 'NIST AC-2'],
      remediation: 'Ensure all POST/PUT/DELETE config endpoints require admin role.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/config/dropdowns`, {
          method: 'POST',
          headers: { ...cfg.headers.anonymous, 'Content-Type': 'application/json' },
          body: JSON.stringify({ category: 'test', label: 'test', value: 'test' }),
        });
        if (!res) return fail('Could not connect to server.');
        if (expectStatus(res, 400, 401, 403, 422)) return pass(`Correctly rejected with HTTP ${res.status}.`);
        return fail(`Expected 400/401/403 but received ${res.status}. Anonymous writes to config may be possible.`);
      },
    },

    {
      id: 'AUTH-005',
      name: 'Email header without access token treated as anonymous',
      description: 'Sending only an x-forwarded-email header without the x-forwarded-access-token should NOT authenticate the user. This prevents header injection from a compromised proxy.',
      severity: 'CRITICAL',
      frameworks: ['HIPAA § 164.312(d)', 'SOC 2 CC6.2', 'OWASP A07:2021', 'NIST IA-2'],
      remediation: 'auth_identity.py must require both email AND token to authenticate. Token-less email-only requests must be treated as anonymous.',
      run: async (cfg) => {
        const emailOnlyHeaders = { 'x-forwarded-email': cfg.actors.admin.email };
        const { res } = await safeFetch(`${cfg.baseUrl}/api/config`, { headers: emailOnlyHeaders });
        if (!res) return fail('Could not connect to server.');
        if (expectStatus(res, 400, 401, 403)) return pass(`Email-only request correctly rejected with HTTP ${res.status}.`, `Email header was: ${cfg.actors.admin.email}`);
        return fail(`Email-only request returned ${res.status}. Token-less authentication may be possible — this is a HIPAA access control violation.`, `Email: ${cfg.actors.admin.email}, Status: ${res.status}`);
      },
    },

    {
      id: 'AUTH-006',
      name: 'Arbitrary email + arbitrary token rejected on role-protected endpoints',
      description: 'A made-up user identity (not in role assignments) should not be able to access role-gated endpoints, even with a valid-looking token.',
      severity: 'HIGH',
      frameworks: ['SOC 2 CC6.3', 'NIST AC-3', 'OWASP A01:2021'],
      remediation: 'Role checks must look up the actor in the role_assignments table, not just trust the identity headers.',
      run: async (cfg) => {
        const unknownHeaders = {
          'x-forwarded-email': 'unknown.user@hacker.example.com',
          'x-forwarded-access-token': 'arbitrary-token-12345',
          'x-forwarded-user': 'unknown.user@hacker.example.com',
        };
        const { res } = await safeFetch(`${cfg.baseUrl}/api/config`, { headers: unknownHeaders });
        if (!res) return fail('Could not connect to server.');
        if (expectStatus(res, 400, 401, 403)) return pass(`Unknown actor correctly rejected with HTTP ${res.status}.`);
        return fail(`Unknown actor with arbitrary token received ${res.status}. Role-based access control may not be enforced.`);
      },
    },

    {
      id: 'AUTH-007',
      name: 'Analyst role cannot access admin-only /api/config',
      description: 'An authenticated analyst user must be blocked from admin endpoints. Role escalation between analyst and admin must be enforced at the route layer.',
      severity: 'HIGH',
      frameworks: ['HIPAA § 164.312(a)(1)', 'SOC 2 CC6.3', 'OWASP A01:2021', 'NIST AC-3'],
      remediation: 'Route registration must call actor_with_role(request, ROLE_ADMIN) — not just authenticated_actor — for all /api/config routes.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/config`, { headers: cfg.headers.analyst });
        if (!res) return fail('Could not connect to server. Ensure the E2E stack is running with seeded role data.');
        if (expectStatus(res, 400, 401, 403)) return pass(`Analyst correctly blocked from /api/config with HTTP ${res.status}.`);
        if (expectStatus(res, 200)) return fail(`Analyst received 200 from /api/config — privilege escalation from ANALYST to ADMIN role. HIPAA requires minimum necessary access.`, `Analyst email: ${cfg.actors.analyst.email}`);
        return warn(`Unexpected status ${res.status}. Verify the analyst role assignment is seeded in the test database.`);
      },
    },

    {
      id: 'AUTH-008',
      name: 'Manager role cannot access admin-only config endpoints',
      description: 'Manager-level users should not be able to modify system configuration. Only ADMIN role should have write access to /api/config.',
      severity: 'HIGH',
      frameworks: ['SOC 2 CC6.3', 'NIST AC-3', 'OWASP A01:2021'],
      remediation: 'Confirm actor_with_role(request, ROLE_ADMIN) is enforced on all config write routes.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/config`, { headers: cfg.headers.manager });
        if (!res) return fail('Could not connect to server.');
        if (expectStatus(res, 400, 401, 403)) return pass(`Manager correctly blocked from /api/config with HTTP ${res.status}.`);
        if (expectStatus(res, 200)) return fail(`Manager received 200 from /api/config — ROLE_ADMIN check may not be enforced.`, `Manager email: ${cfg.actors.manager.email}`);
        return warn(`Unexpected status ${res.status}.`);
      },
    },

    {
      id: 'AUTH-009',
      name: 'Admin can access protected endpoints (positive test)',
      description: 'Confirms the authentication chain works end-to-end for the ADMIN role — required to validate that security controls are working, not just blocking everything.',
      severity: 'INFO',
      frameworks: ['HIPAA § 164.312(a)(1)', 'SOC 2 CC6.2'],
      remediation: 'If this fails, authentication headers may be misconfigured or the test database may lack the admin role assignment.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/config`, { headers: cfg.headers.admin });
        if (!res) return fail('Could not connect to server. Ensure the stack is running.', null, 'Run: node scripts/e2e/start-stack.mjs');
        if (expectStatus(res, 200)) return pass(`Admin authenticated and received 200 from /api/config.`);
        return fail(`Admin received ${res.status} — authentication may be broken. Check the RRLMS_ROLE_SCOPES configuration and token headers.`, `Admin email: ${cfg.actors.admin.email}`);
      },
    },

    {
      id: 'AUTH-010',
      name: 'Auth headers not echoed in error response bodies',
      description: 'When a request is rejected, the response body must not echo back authentication headers (tokens, emails). Leaking tokens in error bodies is an information disclosure vulnerability.',
      severity: 'HIGH',
      frameworks: ['OWASP A09:2021', 'NIST SI-12', 'SOC 2 CC6.6'],
      remediation: 'Ensure exception handlers never include request headers in their response payload.',
      run: async (cfg) => {
        const testToken = 'sec-test-token-' + Date.now();
        const headers = {
          'x-forwarded-access-token': testToken,
          'x-forwarded-email': 'noauth@test.example.com',
        };
        const { res, body } = await safeFetch(`${cfg.baseUrl}/api/config`, { headers });
        if (!res) return fail('Could not connect to server.');
        const bodyStr = typeof body === 'string' ? body : JSON.stringify(body ?? '');
        if (bodyStr.includes(testToken)) {
          return fail(`Access token was echoed in the error response body — token leakage detected.`, `Token found in: ${bodyStr.slice(0, 300)}`);
        }
        return pass('Auth token was not reflected in the error response body.');
      },
    },

    {
      id: 'AUTH-011',
      name: '/api/health endpoint accessible (public baseline)',
      description: 'The health check endpoint should be publicly accessible without authentication. This is a baseline connectivity test — failure here means all other tests will fail due to connectivity.',
      severity: 'INFO',
      frameworks: [],
      remediation: 'Ensure the backend is running and /api/health is not protected by auth middleware.',
      run: async (cfg) => {
        const { res, error } = await safeFetch(`${cfg.baseUrl}/api/health`, { headers: cfg.headers.anonymous });
        if (error) return fail(`Cannot reach server: ${error.message}`, null, 'Start the app: npm run api or use start-local-testing.bat');
        if (!res) return fail('Server did not respond.');
        if (expectStatus(res, 200)) return pass(`Health endpoint reachable — HTTP ${res.status}.`);
        return warn(`Health endpoint returned ${res.status}. Expected 200. Other tests may have false results.`);
      },
    },

  ],
};
