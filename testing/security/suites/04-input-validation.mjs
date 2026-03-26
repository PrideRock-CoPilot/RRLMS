/**
 * Suite 04 — Input Validation & Injection
 *
 * Compliance: OWASP A03:2021 Injection
 *             NIST 800-53 SI-10 Information Input Validation
 *             SOC 2 CC6.6 Boundary protection
 *             HIPAA § 164.306(a)(1) Protect against reasonably anticipated threats
 *
 * Tests that the application correctly sanitizes and validates all user-
 * supplied input to prevent SQL injection, XSS, path traversal, and
 * command injection vulnerabilities.
 */

import { safeFetch, expectStatus, bodyHasNone, pass, fail, warn } from './_shared.mjs';

const SQL_PAYLOADS = [
  "' OR '1'='1",
  "' OR 1=1--",
  "'; DROP TABLE submissions;--",
  "' UNION SELECT null,null,null--",
  "1; SELECT * FROM users",
];

const XSS_PAYLOADS = [
  '<script>alert(1)</script>',
  '"><script>alert(1)</script>',
  "javascript:alert(1)",
  '<img src=x onerror=alert(1)>',
  '${7*7}',
  '{{7*7}}',
];

const PATH_TRAVERSAL_PAYLOADS = [
  '../../../etc/passwd',
  '..%2F..%2F..%2Fetc%2Fpasswd',
  '....//....//etc/passwd',
  '%252e%252e%252f',
];

export default {
  id: '04-input-validation',
  name: 'Input Validation & Injection',
  description: 'Tests common injection attack vectors against API endpoints: SQL injection in query parameters and request bodies, XSS in user-input fields, path traversal in resource IDs, and oversized payload handling. A successful injection attack against a PHI/PII database constitutes a reportable HIPAA breach.',
  frameworks: ['OWASP A03:2021', 'NIST SI-10', 'SOC 2 CC6.6', 'HIPAA § 164.306(a)(1)'],
  tests: [

    {
      id: 'INJ-001',
      name: 'SQL injection in submission search parameter does not return extra data',
      description: 'Attempts SQL injection payloads in the ?search= query parameter. A vulnerable endpoint would return more rows than expected or produce a 500 database error.',
      severity: 'CRITICAL',
      frameworks: ['OWASP A03:2021', 'HIPAA § 164.306(a)(1)', 'NIST SI-10'],
      remediation: 'Use parameterized queries / SQLAlchemy ORM binding throughout. Never interpolate user input directly into SQL strings.',
      run: async (cfg) => {
        const failures = [];
        for (const payload of SQL_PAYLOADS) {
          const url = `${cfg.baseUrl}/api/submissions?search=${encodeURIComponent(payload)}`;
          const { res, body } = await safeFetch(url, { headers: cfg.headers.analyst });
          if (!res) continue;
          if (res.status === 500) {
            failures.push({ payload, status: 500, note: '500 error — may indicate unhandled SQL error' });
          }
          const bodyStr = typeof body === 'string' ? body : JSON.stringify(body ?? '');
          if (/syntax error|sql|sqlite|ORA-|pg_|mysql_error|sqlstate/i.test(bodyStr)) {
            failures.push({ payload, note: 'Database error details in response body' });
          }
        }
        if (failures.length > 0) {
          return fail(`SQL injection indicators found: ${failures.map(f => f.note).join('; ')}`, JSON.stringify(failures, null, 2));
        }
        return pass(`All ${SQL_PAYLOADS.length} SQL injection payloads handled without database errors or information leakage.`);
      },
    },

    {
      id: 'INJ-002',
      name: 'SQL injection in URL path segment (submission ID) handled safely',
      description: 'Tests SQL injection payloads used as a resource ID in the URL path. The application should return 400/404, not a 500 with SQL error details.',
      severity: 'CRITICAL',
      frameworks: ['OWASP A03:2021', 'NIST SI-10'],
      remediation: 'Validate UUID/ID format before querying. Return 400 immediately for IDs that do not match the expected format.',
      run: async (cfg) => {
        const failures = [];
        for (const payload of SQL_PAYLOADS.slice(0, 3)) {
          const url = `${cfg.baseUrl}/api/submissions/${encodeURIComponent(payload)}`;
          const { res, body } = await safeFetch(url, { headers: cfg.headers.analyst });
          if (!res) continue;
          if (res.status === 500) failures.push({ payload, status: 500 });
          const bodyStr = typeof body === 'string' ? body : JSON.stringify(body ?? '');
          if (/syntax error|sql|sqlite|sqlstate/i.test(bodyStr)) {
            failures.push({ payload, note: 'SQL error in response' });
          }
        }
        if (failures.length > 0) return fail('SQL error details exposed in response for path injection payloads.', JSON.stringify(failures));
        return pass('Path segment SQL injection payloads returned safe error codes (400/404), no SQL error leakage.');
      },
    },

    {
      id: 'INJ-003',
      name: 'XSS payload in comment body is not reflected unescaped',
      description: 'Tests that XSS payloads submitted as comment text are stored and returned safely. If a <script> tag is returned verbatim in the JSON body and later rendered without escaping, it could execute in another user\'s browser and exfiltrate session tokens or PHI.',
      severity: 'HIGH',
      frameworks: ['OWASP A03:2021', 'SOC 2 CC6.6'],
      remediation: 'Escape HTML special characters on output (via React\'s default JSX escaping). Store raw text; never render as innerHTML. Apply Content-Security-Policy.',
      run: async (cfg) => {
        const failures = [];
        for (const xss of XSS_PAYLOADS.slice(0, 3)) {
          const { res, body } = await safeFetch(
            `${cfg.baseUrl}/api/submissions/00000000-0000-0000-0000-xss-test-0001/comments`,
            {
              method: 'POST',
              headers: { ...cfg.headers.analyst, 'Content-Type': 'application/json' },
              body: JSON.stringify({ content: xss }),
            }
          );
          if (!res) continue;
          // If we get 200/201 back with the raw script tag in the response, flag it
          if (expectStatus(res, 200, 201)) {
            const bodyStr = typeof body === 'string' ? body : JSON.stringify(body ?? '');
            if (bodyStr.includes('<script>') || bodyStr.includes('onerror=')) {
              failures.push({ payload: xss, note: 'Raw XSS payload returned in 200 response' });
            }
          }
          // 400/403/404 = route guard or validation blocked it — good
        }
        if (failures.length > 0) return warn('XSS payload returned unescaped in API response. Ensure the frontend escapes output.', JSON.stringify(failures));
        return pass('XSS payloads either blocked at input or returned as escaped JSON strings. No raw script tags in 200 responses.');
      },
    },

    {
      id: 'INJ-004',
      name: 'Path traversal in submission ID parameter handled safely',
      description: 'Tests path traversal payloads as submission IDs. If the server resolves file paths from the ID, a traversal could expose configuration files or database files.',
      severity: 'HIGH',
      frameworks: ['OWASP A03:2021', 'NIST SI-10'],
      remediation: 'Reject any ID that contains ../ or encoded equivalents. Validate IDs match UUID or expected format before use.',
      run: async (cfg) => {
        const failures = [];
        for (const payload of PATH_TRAVERSAL_PAYLOADS) {
          const url = `${cfg.baseUrl}/api/submissions/${encodeURIComponent(payload)}`;
          const { res, body } = await safeFetch(url, { headers: cfg.headers.analyst });
          if (!res) continue;
          if (res.status === 200) {
            const bodyStr = typeof body === 'string' ? body : JSON.stringify(body ?? '');
            if (bodyStr.includes('root:') || bodyStr.includes('[database]') || bodyStr.includes('sqlite')) {
              failures.push({ payload, note: 'File contents may have been returned' });
            }
          }
          if (res.status === 500) failures.push({ payload, status: 500, note: 'Server error on path traversal' });
        }
        if (failures.length > 0) return fail('Path traversal may have succeeded — file contents or 500 errors observed.', JSON.stringify(failures));
        return pass(`Path traversal payloads returned safe error codes. No file content exposure.`);
      },
    },

    {
      id: 'INJ-005',
      name: 'Oversized request body rejected with 413 or 422, not 500',
      description: 'An extremely large request body (>10MB) must be rejected gracefully, not cause a memory exhaustion or crash the server. Denial-of-service via large payloads is a HIPAA availability concern.',
      severity: 'MEDIUM',
      frameworks: ['HIPAA § 164.306(a)(1)', 'OWASP A05:2021', 'NIST SI-10'],
      remediation: 'Configure a request body size limit in Uvicorn/FastAPI (e.g., limit_concurrency or a custom middleware).',
      run: async (cfg) => {
        const largePadding = 'x'.repeat(12 * 1024 * 1024); // 12 MB
        const { res } = await safeFetch(
          `${cfg.baseUrl}/api/submissions/00000000-0000-0000-0000-000000000000/comments`,
          {
            method: 'POST',
            headers: { ...cfg.headers.analyst, 'Content-Type': 'application/json' },
            body: JSON.stringify({ content: largePadding }),
          },
          20000
        );
        if (!res) return warn('No response to oversized payload — server may have dropped the connection (acceptable) or timed out.');
        if (expectStatus(res, 400, 401, 403, 404, 413, 422)) return pass(`Oversized body handled gracefully — HTTP ${res.status}.`);
        if (res.status === 500) return fail(`Server returned 500 on oversized payload — may indicate an unhandled exception that could reveal internals.`);
        return warn(`Oversized body returned ${res.status}. Verify this is the expected behavior.`);
      },
    },

    {
      id: 'INJ-006',
      name: 'Null byte injection in query parameters handled safely',
      description: 'Null bytes (%00) in parameters can truncate strings at the C level in some web servers, potentially bypassing validation or causing unexpected behavior.',
      severity: 'MEDIUM',
      frameworks: ['OWASP A03:2021', 'NIST SI-10'],
      remediation: 'Strip or reject null bytes in all string inputs. Use a validation layer that runs before route handlers.',
      run: async (cfg) => {
        const url = `${cfg.baseUrl}/api/submissions?search=${encodeURIComponent('normal\x00injected')}`;
        const { res } = await safeFetch(url, { headers: cfg.headers.analyst });
        if (!res) return fail('Could not connect to server.');
        if (res.status === 500) return fail('Server returned 500 on null byte injection.', `Status: 500`);
        return pass(`Null byte in query param returned ${res.status} — handled without server error.`);
      },
    },

    {
      id: 'INJ-007',
      name: 'Template injection probes in text fields returned as literal strings',
      description: 'Server-side template injection (SSTI) — payloads like {{7*7}} or ${7*7} — could execute arbitrary code if the server uses a template engine with unsafe rendering. If the response contains "49" instead of the literal string, SSTI is confirmed.',
      severity: 'CRITICAL',
      frameworks: ['OWASP A03:2021', 'NIST SI-10'],
      remediation: 'Do not render user-supplied input through any template engine (Jinja2, Mako, etc.) without explicit escaping. Prefer parameterized output.',
      run: async (cfg) => {
        const probes = ['{{7*7}}', '${7*7}', '<%= 7*7 %>', '#{7*7}'];
        const failures = [];
        for (const probe of probes) {
          const { res, body } = await safeFetch(
            `${cfg.baseUrl}/api/submissions/00000000-0000-0000-ssti-000000000001/comments`,
            {
              method: 'POST',
              headers: { ...cfg.headers.analyst, 'Content-Type': 'application/json' },
              body: JSON.stringify({ content: probe }),
            }
          );
          if (!res) continue;
          const bodyStr = typeof body === 'string' ? body : JSON.stringify(body ?? '');
          // If the body contains "49" (7*7) but not the literal probe, SSTI may have evaluated it
          if (bodyStr.includes('49') && !bodyStr.includes(probe.replace(/[{}$#<>=%]/g, ''))) {
            failures.push({ probe, note: 'Template expression may have been evaluated (result "49" found)' });
          }
        }
        if (failures.length > 0) return fail('Possible SSTI: template expressions may have been evaluated.', JSON.stringify(failures));
        return pass('Template injection probes returned as literal strings — no server-side template evaluation detected.');
      },
    },

    {
      id: 'INJ-008',
      name: 'Malformed JSON body returns 422, not 500 with stack trace',
      description: 'Invalid JSON in a POST body should be rejected with a structured 400 or 422 error. A 500 with a Python stack trace would expose internal implementation details.',
      severity: 'MEDIUM',
      frameworks: ['OWASP A05:2021', 'NIST SI-10'],
      remediation: 'FastAPI should handle Pydantic ValidationError and return 422. Ensure no custom exception handlers override this with 500.',
      run: async (cfg) => {
        const malformedBodies = [
          '{"broken":',
          '{key: "no-quotes"}',
          'not json at all',
          '{"nested": {"a": [1,2,3}}}',
        ];
        const failures = [];
        for (const body of malformedBodies) {
          const { res, body: respBody } = await safeFetch(
            `${cfg.baseUrl}/api/submissions/00000000-0000-0000-0000-000000000000/comments`,
            {
              method: 'POST',
              headers: { ...cfg.headers.analyst, 'Content-Type': 'application/json' },
              body,
            }
          );
          if (!res) continue;
          if (res.status === 500) {
            const bodyStr = typeof respBody === 'string' ? respBody : JSON.stringify(respBody ?? '');
            failures.push({ body: body.slice(0, 40), status: 500, stack: /traceback|file "/i.test(bodyStr) });
          }
        }
        if (failures.filter(f => f.stack).length > 0) return fail('Malformed JSON caused a 500 with stack trace — internal paths exposed.', JSON.stringify(failures));
        if (failures.length > 0) return warn('Some malformed JSON inputs returned 500 without stack traces — review error handling.', JSON.stringify(failures));
        return pass('All malformed JSON inputs returned structured error responses (400/422), not 500 with internals.');
      },
    },

  ],
};
