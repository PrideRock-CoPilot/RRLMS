/**
 * Suite 07 — Session & Token Security
 *
 * Compliance: HIPAA § 164.312(a)(2)(iii) Automatic Logoff
 *             OWASP A07:2021 Identification and Authentication Failures
 *             SOC 2 CC6.2 (Authentication), CC6.6 (Boundary protection)
 *             NIST 800-53 AC-11 (Session Lock), IA-5 (Authenticator Management)
 *
 * Verifies that session tokens and authentication credentials are handled
 * securely in HTTP responses, that tokens are not exposed in URLs, and
 * that cookie flags are set correctly when cookies are used.
 */

import { safeFetch, expectStatus, hasHeader, pass, fail, warn } from './_shared.mjs';

export default {
  id: '07-session-security',
  name: 'Session & Token Security',
  description: 'Checks that authentication tokens are not exposed in URL parameters, that any Set-Cookie headers include HttpOnly/Secure/SameSite flags, and that session-related headers do not leak identity information.',
  frameworks: ['HIPAA § 164.312(a)(2)(iii)', 'OWASP A07:2021', 'SOC 2 CC6.2', 'SOC 2 CC6.6', 'NIST AC-11', 'NIST IA-5'],
  tests: [

    {
      id: 'SESS-001',
      name: 'Authentication tokens not transmitted in URL query parameters',
      description: 'Tokens in URLs appear in browser history, proxy logs, CDN logs, and Referer headers — all places attackers can find them. This test checks that the application does not accept or generate token-bearing URLs.',
      severity: 'HIGH',
      frameworks: ['OWASP A07:2021', 'NIST IA-5', 'HIPAA § 164.312(e)(1)'],
      remediation: 'Always transmit auth tokens in Authorization or custom headers, never in URLs. Reject any request that includes a token query parameter.',
      run: async (cfg) => {
        // Test that passing token via URL query param does NOT authenticate
        const testToken = cfg.actors.admin.token;
        const { res: resQuery } = await safeFetch(
          `${cfg.baseUrl}/api/config?token=${encodeURIComponent(testToken)}&access_token=${encodeURIComponent(testToken)}`,
          { headers: {} }  // No auth headers — only URL params
        );
        if (!resQuery) return fail('Could not connect to server.');
        if (expectStatus(resQuery, 400, 401, 403)) {
          return pass('Token in URL query parameter does not authenticate — request correctly rejected.');
        }
        if (expectStatus(resQuery, 200)) {
          return fail('Token accepted via URL query parameter — authentication bypass via URL possible. Tokens in URLs appear in server logs and browser history.', `Token was: ${testToken.slice(0, 20)}...`);
        }
        return pass(`URL-based token returned ${resQuery.status} — not authenticated via URL.`);
      },
    },

    {
      id: 'SESS-002',
      name: 'Set-Cookie header includes HttpOnly flag',
      description: 'HttpOnly prevents JavaScript from reading the cookie, blocking XSS-based session hijacking. If the application uses cookies for session state, they must have HttpOnly set.',
      severity: 'HIGH',
      frameworks: ['OWASP A07:2021', 'SOC 2 CC6.6', 'NIST IA-5'],
      remediation: 'Set HttpOnly on all session/auth cookies. If using JWT in cookies, set HttpOnly=true.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/health`, { headers: cfg.headers.admin });
        if (!res) return fail('Could not connect to server.');
        const cookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
        const cookieStr = cookies.join('; ');
        if (cookies.length === 0) {
          return pass('No Set-Cookie headers found on health endpoint. This application uses header-based auth (not cookies) — HttpOnly check not applicable.');
        }
        const missingHttpOnly = cookies.filter(c => !c.toLowerCase().includes('httponly'));
        if (missingHttpOnly.length > 0) {
          return fail(`${missingHttpOnly.length} cookie(s) missing HttpOnly flag: ${missingHttpOnly.map(c => c.split(';')[0]).join(', ')}`, cookieStr);
        }
        return pass(`All ${cookies.length} cookie(s) include HttpOnly flag.`);
      },
    },

    {
      id: 'SESS-003',
      name: 'Set-Cookie header includes Secure flag',
      description: 'The Secure flag prevents the cookie from being sent over HTTP connections, protecting it from network interception.',
      severity: 'HIGH',
      frameworks: ['OWASP A07:2021', 'SOC 2 CC6.7', 'HIPAA § 164.312(e)(1)'],
      remediation: 'Set Secure on all session/auth cookies. This is enforced automatically on Databricks Apps (HTTPS only).',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/health`, { headers: cfg.headers.admin });
        if (!res) return fail('Could not connect to server.');
        const cookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
        if (cookies.length === 0) return pass('No cookies set — header-based auth does not require Secure flag.');
        const isHttps = cfg.baseUrl.startsWith('https://');
        const missingSecure = cookies.filter(c => !c.toLowerCase().includes('secure'));
        if (missingSecure.length > 0 && isHttps) {
          return fail(`${missingSecure.length} cookie(s) missing Secure flag on HTTPS endpoint.`, cookies.join('\n'));
        }
        if (missingSecure.length > 0) {
          return warn(`${missingSecure.length} cookie(s) missing Secure flag. This is acceptable on localhost but must be fixed before production deployment.`);
        }
        return pass(`All cookies include Secure flag.`);
      },
    },

    {
      id: 'SESS-004',
      name: 'Set-Cookie header includes SameSite attribute',
      description: 'SameSite=Strict or SameSite=Lax prevents CSRF attacks by restricting cross-origin cookie sending. SameSite=None is only acceptable for explicitly cross-origin use cases.',
      severity: 'HIGH',
      frameworks: ['OWASP A01:2021 (CSRF)', 'SOC 2 CC6.6'],
      remediation: 'Set SameSite=Strict or SameSite=Lax on all session cookies.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/health`, { headers: cfg.headers.admin });
        if (!res) return fail('Could not connect to server.');
        const cookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
        if (cookies.length === 0) return pass('No cookies set — SameSite check not applicable to header-based auth.');
        const missingSameSite = cookies.filter(c => !c.toLowerCase().includes('samesite'));
        const noneWithoutSecure = cookies.filter(c => c.toLowerCase().includes('samesite=none') && !c.toLowerCase().includes('secure'));
        if (noneWithoutSecure.length > 0) return fail('SameSite=None without Secure flag — cross-site cookie is insecure.');
        if (missingSameSite.length > 0) return warn(`${missingSameSite.length} cookie(s) have no SameSite attribute — defaults to None in older browsers, allowing CSRF.`);
        return pass('All cookies include SameSite attribute.');
      },
    },

    {
      id: 'SESS-005',
      name: 'Auth token not reflected in response body or Location header',
      description: 'If the server echoes back the token value from the request (in body, Location, or X-* headers), it creates an unnecessary exposure vector — the token is now in server logs twice.',
      severity: 'MEDIUM',
      frameworks: ['OWASP A07:2021', 'NIST IA-5'],
      remediation: 'Never echo authentication tokens back in response bodies or response headers.',
      run: async (cfg) => {
        const testToken = `rrlms-session-test-${Date.now()}`;
        const { res, body } = await safeFetch(`${cfg.baseUrl}/api/health`, {
          headers: {
            ...cfg.headers.admin,
            'x-forwarded-access-token': testToken,
          },
        });
        if (!res) return fail('Could not connect to server.');
        const bodyStr = typeof body === 'string' ? body : JSON.stringify(body ?? '');
        const locationHeader = res.headers.get('location') ?? '';
        if (bodyStr.includes(testToken) || locationHeader.includes(testToken)) {
          return fail('Auth token reflected in response body or Location header.', `Token found in: ${bodyStr.includes(testToken) ? 'body' : 'location header'}`);
        }
        // Check all response headers
        const headerStr = [...res.headers.entries()].map(([k, v]) => `${k}: ${v}`).join('\n');
        if (headerStr.includes(testToken)) {
          return warn('Auth token appears in a response header.', `Found in headers.`);
        }
        return pass('Auth token not reflected in response body or headers.');
      },
    },

    {
      id: 'SESS-006',
      name: 'CSRF: state-changing operations require correct Content-Type or auth header',
      description: 'CSRF attacks cause a logged-in user\'s browser to send state-changing requests to the application. Without CSRF protection, an attacker\'s page could forge approval or submission actions. Since the app uses header-based auth (not cookie auth), CSRF is mitigated — but this test confirms mutation endpoints reject browser-native form submissions.',
      severity: 'MEDIUM',
      frameworks: ['OWASP A01:2021', 'SOC 2 CC6.6'],
      remediation: 'Header-based authentication (x-forwarded-*) inherently mitigates CSRF since browsers cannot add custom headers via form submissions or img tags. Verify all mutation endpoints require the auth headers.',
      run: async (cfg) => {
        // A form submission attack would come without the x-forwarded auth headers
        // and with application/x-www-form-urlencoded content type
        const { res } = await safeFetch(
          `${cfg.baseUrl}/api/config/dropdowns`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: 'category=csrf-test&label=CSRF+Test&value=csrf',
          }
        );
        if (!res) return fail('Could not connect to server.');
        if (expectStatus(res, 400, 401, 403, 415, 422)) {
          return pass(`Browser form POST (no auth headers, form content-type) blocked — HTTP ${res.status}. Header-based auth prevents CSRF.`);
        }
        if (expectStatus(res, 200, 201)) {
          return fail('Form POST without auth headers succeeded — CSRF protection may be insufficient.', `Status: ${res.status}`);
        }
        return pass(`Form POST returned ${res.status}.`);
      },
    },

  ],
};
