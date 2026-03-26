/**
 * Suite 08 — Error Handling & Information Disclosure
 *
 * Compliance: OWASP A05:2021 Security Misconfiguration
 *             NIST 800-53 SI-11 (Error Handling)
 *             SOC 2 CC6.6 (Boundary protection / Information leakage)
 *
 * Verifies that application errors return safe, generic messages. Stack
 * traces, file paths, SQL queries, and server internals in error responses
 * help attackers map the system and craft targeted attacks.
 */

import { safeFetch, expectStatus, pass, fail, warn } from './_shared.mjs';

export default {
  id: '08-error-handling',
  name: 'Error Handling & Information Disclosure',
  description: 'Verifies that error responses never include Python stack traces, internal file paths, SQL query text, database engine names, or other server internals that would assist an attacker in targeting the system.',
  frameworks: ['OWASP A05:2021', 'NIST SI-11', 'SOC 2 CC6.6'],
  tests: [

    {
      id: 'ERR-001',
      name: '404 responses do not expose file system paths',
      description: 'A 404 for an unknown API route should return a brief JSON message, not a path like "/home/ubuntu/rrlms/backend/app/..." which would expose deployment structure.',
      severity: 'MEDIUM',
      frameworks: ['OWASP A05:2021', 'NIST SI-11'],
      remediation: 'Return {"detail": "Not Found"} for 404s. Ensure FastAPI\'s default exception handler is not overridden with one that includes path information.',
      run: async (cfg) => {
        const { res, body } = await safeFetch(`${cfg.baseUrl}/api/nonexistent-route-security-test-${Date.now()}`, { headers: cfg.headers.admin });
        if (!res) return fail('Could not connect to server.');
        const bodyStr = typeof body === 'string' ? body : JSON.stringify(body ?? '');
        const pathPatterns = [/[/\\]home[/\\]/, /[/\\]usr[/\\]/, /[/\\]app[/\\]backend/, /[A-Z]:[/\\]/, /site-packages/, /\.py["']/];
        const found = pathPatterns.find(p => p.test(bodyStr));
        if (found) return fail(`File system path detected in 404 response: matched pattern ${found}`, bodyStr.slice(0, 500));
        if (bodyStr.length > 1000) return warn(`404 response body is ${bodyStr.length} chars — unusually large. Review for information disclosure.`);
        return pass(`404 response is clean (${bodyStr.length} bytes, no file paths).`);
      },
    },

    {
      id: 'ERR-002',
      name: 'Internal server errors (500) do not expose Python stack traces',
      description: 'Python tracebacks in 500 responses expose function names, file paths, line numbers, and variable values — all useful to an attacker. HIPAA breach data has been found in application error responses.',
      severity: 'CRITICAL',
      frameworks: ['OWASP A05:2021', 'NIST SI-11', 'SOC 2 CC6.6'],
      remediation: 'Ensure FastAPI\'s exception handler returns generic messages for unhandled exceptions. Set debug=False in production. Tracebacks should go to server logs only.',
      run: async (cfg) => {
        // Several ways to provoke a server error: deeply malformed but structurally valid JSON
        const probes = [
          { url: `${cfg.baseUrl}/api/submissions/%00`, note: 'null byte in path' },
          { url: `${cfg.baseUrl}/api/config`, method: 'PUT', body: 'null', ct: 'application/json', note: 'PUT to collection' },
        ];
        const stackTracePattern = /Traceback \(most recent call last\)|File ".*\.py", line \d+|in <module>|raise \w+Error/;
        const failures = [];
        for (const probe of probes) {
          const { res, body } = await safeFetch(probe.url, {
            method: probe.method ?? 'GET',
            headers: { ...cfg.headers.admin, ...(probe.ct ? { 'Content-Type': probe.ct } : {}) },
            body: probe.body,
          });
          if (!res) continue;
          const bodyStr = typeof body === 'string' ? body : JSON.stringify(body ?? '');
          if (stackTracePattern.test(bodyStr)) {
            failures.push({ probe: probe.note, status: res.status, snippet: bodyStr.slice(0, 300) });
          }
        }
        if (failures.length > 0) return fail('Python stack traces found in error responses.', JSON.stringify(failures, null, 2));
        return pass('No Python stack traces found in error responses.');
      },
    },

    {
      id: 'ERR-003',
      name: 'Database error details not exposed in error responses',
      description: 'SQL error messages (e.g., "no such column: submissions.nonexistent_field") tell attackers about the database schema and query structure.',
      severity: 'HIGH',
      frameworks: ['OWASP A05:2021', 'OWASP A03:2021', 'NIST SI-11'],
      remediation: 'Catch database exceptions at the service/repository layer and re-raise as generic 500 errors. Never pass the raw exception message to the HTTP response.',
      run: async (cfg) => {
        const payloads = [
          `${cfg.baseUrl}/api/submissions?sort_by=nonexistent_column_xyzabc`,
          `${cfg.baseUrl}/api/submissions?order=INVALID_DIRECTION`,
        ];
        const dbErrorPattern = /no such (column|table)|sql error|syntax error|ORA-\d+|pg_exception|SQLSTATE|deadlock|foreign key constraint/i;
        const failures = [];
        for (const url of payloads) {
          const { res, body } = await safeFetch(url, { headers: cfg.headers.analyst });
          if (!res) continue;
          const bodyStr = typeof body === 'string' ? body : JSON.stringify(body ?? '');
          if (dbErrorPattern.test(bodyStr)) {
            failures.push({ url, status: res.status, snippet: bodyStr.slice(0, 300) });
          }
        }
        if (failures.length > 0) return fail('Database error details found in API responses.', JSON.stringify(failures));
        return pass('No database error details found in API responses.');
      },
    },

    {
      id: 'ERR-004',
      name: 'Validation errors return 422 with safe field names only (no internals)',
      description: 'Pydantic validation errors in FastAPI return field-level error details by default. These should describe the user\'s input error without exposing internal model names, private field aliases, or database column names.',
      severity: 'LOW',
      frameworks: ['OWASP A05:2021', 'NIST SI-11'],
      remediation: 'Review Pydantic validation error responses. Use field aliases to avoid exposing internal model attribute names.',
      run: async (cfg) => {
        const { res, body } = await safeFetch(`${cfg.baseUrl}/api/config/dropdowns`, {
          method: 'POST',
          headers: { ...cfg.headers.admin, 'Content-Type': 'application/json' },
          body: JSON.stringify({ invalid_field: 'test' }),  // Missing required fields
        });
        if (!res) return fail('Could not connect to server.');
        if (!expectStatus(res, 400, 403, 422)) return warn(`Unexpected status ${res.status} for invalid payload.`);
        if (!expectStatus(res, 422)) return pass(`Request blocked before validation — HTTP ${res.status}.`);
        const bodyStr = typeof body === 'string' ? body : JSON.stringify(body ?? '');
        const dangerousPatterns = [/sa_instance|_sa_|__tablename__|alembic|engine|dialect/i];
        const found = dangerousPatterns.find(p => p.test(bodyStr));
        if (found) return warn('Validation error may expose internal ORM field names.', bodyStr.slice(0, 500));
        return pass('Validation error response contains field-level details without internal ORM exposure.');
      },
    },

    {
      id: 'ERR-005',
      name: 'Consistent 404 vs 403 responses (no resource enumeration via timing/status)',
      description: 'If the app returns 403 when a resource exists but the user lacks permission, and 404 when it does not exist, attackers can probe IDs to map which resources exist in the system — even without reading them.',
      severity: 'MEDIUM',
      frameworks: ['OWASP A01:2021 (IDOR)', 'NIST AC-4'],
      remediation: 'For protected resources, return 404 consistently regardless of whether the resource exists. Only reveal "forbidden" to the resource owner.',
      run: async (cfg) => {
        // Test with an analyst asking for a plausible-looking submission ID
        const knownMissingId = '00000000-0000-0000-dead-000000000000';
        const { res: analystRes } = await safeFetch(`${cfg.baseUrl}/api/submissions/${knownMissingId}`, { headers: cfg.headers.analyst });
        const { res: anonRes } = await safeFetch(`${cfg.baseUrl}/api/submissions/${knownMissingId}`, { headers: cfg.headers.anonymous });
        if (!analystRes || !anonRes) return fail('Could not connect to server.');
        // If anonymous gets 404 and analyst gets 403, it reveals the resource doesn't exist to anon but exists to analyst
        if (anonRes.status === 404 && analystRes.status === 403) {
          return warn('Different status codes returned for existing vs. non-existing resources between roles — may enable resource enumeration.', `Anonymous: ${anonRes.status}, Analyst: ${analystRes.status}`);
        }
        return pass(`Both actors returned consistent responses: anonymous=${anonRes.status}, analyst=${analystRes.status}.`);
      },
    },

    {
      id: 'ERR-006',
      name: 'OPTIONS request does not expose internal route names',
      description: 'CORS preflight OPTIONS requests can return information about allowed routes and methods. The response must not include an index of all available routes.',
      severity: 'LOW',
      frameworks: ['OWASP A05:2021'],
      remediation: 'Ensure OPTIONS responses only return CORS-relevant headers, not route documentation.',
      run: async (cfg) => {
        const { res, body } = await safeFetch(`${cfg.baseUrl}/api/submissions`, {
          method: 'OPTIONS',
          headers: { ...cfg.headers.anonymous, 'Origin': cfg.baseUrl, 'Access-Control-Request-Method': 'POST' },
        });
        if (!res) return fail('Could not connect to server.');
        const bodyStr = typeof body === 'string' ? body : JSON.stringify(body ?? '');
        // Check if route listing / OpenAPI schema is returned
        if (bodyStr.length > 5000) return warn(`OPTIONS response is unusually large (${bodyStr.length} bytes) — may contain route documentation.`);
        return pass(`OPTIONS response is concise (${bodyStr.length} bytes) — no route enumeration detected.`);
      },
    },

  ],
};
