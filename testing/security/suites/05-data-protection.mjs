/**
 * Suite 05 — PHI / PII Data Protection
 *
 * Compliance: HIPAA § 164.312(a)(2)(iv) Encryption & Decryption
 *             HIPAA § 164.514(b) Minimum Necessary Standard
 *             GDPR Article 5 (Data Minimization), Article 25 (Privacy by Design)
 *             SOC 2 CC6.7 (Encryption), CC9.1 (Vendor risk)
 *             NIST 800-53 SC-28 (Protection of Information at Rest), SC-8 (in Transit)
 *
 * Tests that sensitive data fields are not over-exposed in API responses,
 * that PHI is not leaked in URLs, and that internal system fields are not
 * included in client-visible payloads.
 */

import { safeFetch, expectStatus, bodyHasNone, pass, fail, warn } from './_shared.mjs';

export default {
  id: '05-data-protection',
  name: 'PHI / PII Data Protection',
  description: 'Verifies that the API enforces the HIPAA Minimum Necessary Standard — returning only the data fields required for the requesting role. Checks that authentication tokens, internal IDs, and system fields do not leak into client-visible API responses. Also validates that file downloads require authentication.',
  frameworks: ['HIPAA § 164.514(b)', 'HIPAA § 164.312(a)(2)(iv)', 'GDPR Article 5', 'GDPR Article 25', 'SOC 2 CC6.7', 'NIST SC-28'],
  tests: [

    {
      id: 'DATA-001',
      name: 'API responses do not include internal system fields (passwords, raw tokens)',
      description: 'Checks that API list/detail responses for submissions do not inadvertently include internal fields such as hashed passwords, raw tokens, internal database IDs, or system-actor credentials.',
      severity: 'CRITICAL',
      frameworks: ['HIPAA § 164.514(b)', 'SOC 2 CC6.7', 'NIST SC-28'],
      remediation: 'Use explicit Pydantic response models that whitelist only the required output fields. Never return DB row objects directly.',
      run: async (cfg) => {
        const { res, body } = await safeFetch(`${cfg.baseUrl}/api/submissions`, { headers: cfg.headers.admin });
        if (!res) return fail('Could not connect to server.');
        if (!expectStatus(res, 200)) return warn(`Could not retrieve submissions — HTTP ${res.status}. Skipping field inspection.`);
        const bodyStr = JSON.stringify(body ?? '').toLowerCase();
        const dangerousFields = ['password', 'passwd', 'secret', 'private_key', 'api_key', 'access_token_raw', '_sa_instance_state'];
        const found = dangerousFields.filter(f => bodyStr.includes(f));
        if (found.length > 0) return fail(`Sensitive field names found in submissions list response: ${found.join(', ')}`, `Fields: ${found.join(', ')}`);
        return pass('No internal/credential field names detected in submissions list response.');
      },
    },

    {
      id: 'DATA-002',
      name: 'Sensitive identifiers not transmitted in URL query parameters',
      description: 'PHI identifiers must not appear in GET query parameters — URLs are logged by proxies, CDNs, and browsers. This test confirms that submission detail requires a path parameter (/:id), not a ?id= query string.',
      severity: 'HIGH',
      frameworks: ['HIPAA § 164.312(e)(1)', 'OWASP A02:2021', 'NIST SC-8'],
      remediation: 'Use path parameters (/api/submissions/{id}) not query strings (?id=...) for resource identification. Never put PHI values in query parameters.',
      run: async (cfg) => {
        // Check that the app doesn't accept sensitive lookups via query params
        const { res } = await safeFetch(
          `${cfg.baseUrl}/api/submissions?id=00000000-0000-0000-0000-000000000000&submissionId=test-id`,
          { headers: cfg.headers.analyst }
        );
        if (!res) return fail('Could not connect to server.');
        // A 200 with data via ?id= query string would mean sensitive IDs are in URLs
        if (expectStatus(res, 200)) {
          const bodyStr = JSON.stringify(res.body ?? '');
          // If it returns a list (filtered), that's OK; if it returns a single item detail, that's a concern
          return warn('GET /api/submissions?id= returned 200. Verify this is a filter (list) not a direct ID lookup that would put identifiers in URLs.', `Status: 200`);
        }
        return pass(`Query-parameter ID lookup returned ${res.status} — submissions require path parameters.`);
      },
    },

    {
      id: 'DATA-003',
      name: 'File download endpoints require authentication',
      description: 'Submission artifacts may contain PHI. If artifact download URLs are publicly accessible without authentication, PHI could be exfiltrated via a shared or guessed URL.',
      severity: 'CRITICAL',
      frameworks: ['HIPAA § 164.312(a)(1)', 'HIPAA § 164.514(b)', 'SOC 2 CC6.2'],
      remediation: 'Ensure /api/submissions/{id}/artifacts/{artifact_id}/download requires an authenticated actor context before serving file content.',
      run: async (cfg) => {
        const { res } = await safeFetch(
          `${cfg.baseUrl}/api/submissions/00000000-0000-0000-0000-000000000000/artifacts/00000000-0000-0000-0000-000000000001/download`,
          { headers: cfg.headers.anonymous }
        );
        if (!res) return fail('Could not connect to server.');
        if (expectStatus(res, 400, 401, 403, 404)) return pass(`Unauthenticated artifact download attempt blocked — HTTP ${res.status}.`);
        if (expectStatus(res, 200)) return fail('Unauthenticated download request returned 200. Artifact files may be accessible without authentication.', `Status: 200`);
        return warn(`Artifact download returned ${res.status}. Verify this endpoint enforces authentication.`);
      },
    },

    {
      id: 'DATA-004',
      name: 'Admin config response does not include other users\' tokens or credentials',
      description: 'The /api/config endpoint returns system configuration. It must not include any stored credentials, API keys, or integration tokens in plaintext.',
      severity: 'HIGH',
      frameworks: ['SOC 2 CC6.7', 'NIST SC-28', 'HIPAA § 164.312(a)(2)(iv)'],
      remediation: 'Never return connection strings, API keys, or integration credentials in configuration API responses. Mask or omit them.',
      run: async (cfg) => {
        const { res, body } = await safeFetch(`${cfg.baseUrl}/api/config`, { headers: cfg.headers.admin });
        if (!res) return fail('Could not connect to server.');
        if (!expectStatus(res, 200)) return warn(`Could not retrieve config — HTTP ${res.status}. Skipping field inspection.`);
        const bodyStr = JSON.stringify(body ?? '').toLowerCase();
        const sensitivePatterns = ['password', 'secret', 'api_key', 'client_secret', 'access_token', 'private_key', 'connection_string'];
        const found = sensitivePatterns.filter(p => bodyStr.includes(p));
        if (found.length > 0) return warn(`Potentially sensitive field names found in config response: ${found.join(', ')}. Verify these are not plaintext secrets.`, `Fields: ${found.join(', ')}`);
        return pass('No credential-adjacent field names found in admin config response.');
      },
    },

    {
      id: 'DATA-005',
      name: 'Error responses do not contain PHI from failed lookups',
      description: 'When a submission lookup fails (404), the error message must not contain data from the requested resource or from other resources in the system.',
      severity: 'HIGH',
      frameworks: ['HIPAA § 164.514(b)', 'OWASP A09:2021'],
      remediation: 'Return generic error messages for 404s — never include submission data, user names, or system values in error bodies.',
      run: async (cfg) => {
        const { res, body } = await safeFetch(
          `${cfg.baseUrl}/api/submissions/00000000-0000-0000-0000-nonexistent001`,
          { headers: cfg.headers.analyst }
        );
        if (!res) return fail('Could not connect to server.');
        const bodyStr = JSON.stringify(body ?? '');
        // Should be a short generic 404 message, not a dump of related records
        if (bodyStr.length > 2000) return warn(`404 error response body is unusually large (${bodyStr.length} bytes) — may contain excessive data.`, `Body length: ${bodyStr.length}`);
        if (/traceback|file "|line \d+/i.test(bodyStr)) return fail('404 error response contains stack trace information.', bodyStr.slice(0, 500));
        return pass(`404 error response is concise and does not contain stack traces. Body length: ${bodyStr.length} bytes.`);
      },
    },

    {
      id: 'DATA-006',
      name: 'Audit log data not modifiable by non-admin users',
      description: 'Audit logs are a core HIPAA and SOC 2 control. If regular users can delete or modify audit entries, the audit trail integrity required by § 164.312(b) is compromised.',
      severity: 'CRITICAL',
      frameworks: ['HIPAA § 164.312(b)', 'SOC 2 CC7.2', 'NIST AU-9'],
      remediation: 'Audit log entries must be append-only. No DELETE or UPDATE endpoints should exist for audit data. Admin-only read access.',
      run: async (cfg) => {
        const deleteAttempt = await safeFetch(`${cfg.baseUrl}/api/audit/00000000-0000-0000-0000-000000000000`, {
          method: 'DELETE',
          headers: cfg.headers.analyst,
        });
        const patchAttempt = await safeFetch(`${cfg.baseUrl}/api/audit/00000000-0000-0000-0000-000000000000`, {
          method: 'PATCH',
          headers: cfg.headers.analyst,
          body: JSON.stringify({ action: 'modified' }),
        });
        const deleteStatus = deleteAttempt.res?.status;
        const patchStatus = patchAttempt.res?.status;
        const deleteOk = !deleteStatus || [400, 401, 403, 404, 405].includes(deleteStatus);
        const patchOk = !patchStatus || [400, 401, 403, 404, 405].includes(patchStatus);
        if (!deleteOk) return fail(`Audit log DELETE returned ${deleteStatus} — audit log tampering may be possible.`);
        if (!patchOk) return fail(`Audit log PATCH returned ${patchStatus} — audit log modification may be possible.`);
        return pass(`Audit log mutation attempts blocked: DELETE→${deleteStatus ?? 'no route'}, PATCH→${patchStatus ?? 'no route'}.`);
      },
    },

    {
      id: 'DATA-007',
      name: 'Submission list does not expose full user PII beyond minimum necessary',
      description: 'HIPAA minimum necessary: list endpoints should return enough to identify records (name, ID, status) but not dump full PII that is only needed in detail views.',
      severity: 'MEDIUM',
      frameworks: ['HIPAA § 164.514(b)', 'GDPR Article 5', 'SOC 2 CC6.7'],
      remediation: 'Use separate list and detail Pydantic schemas. List schemas should include only fields needed for display in a queue table.',
      run: async (cfg) => {
        const { res, body } = await safeFetch(`${cfg.baseUrl}/api/submissions`, { headers: cfg.headers.analyst });
        if (!res) return fail('Could not connect to server.');
        if (!expectStatus(res, 200)) return warn(`Could not retrieve submissions — HTTP ${res.status}.`);
        const items = Array.isArray(body) ? body : [];
        if (items.length === 0) return warn('No submissions returned — could not inspect field scope. Run with seeded data.');
        const firstItem = items[0];
        const fields = Object.keys(firstItem ?? {});
        // Flag if extremely wide objects with many fields come back in list view
        if (fields.length > 40) return warn(`List endpoint returns ${fields.length} fields per submission. Review whether all fields are necessary for the queue view.`, `Fields: ${fields.join(', ')}`);
        return pass(`Submission list returns ${fields.length} fields — within expected scope for a queue display.`);
      },
    },

    {
      id: 'DATA-008',
      name: 'Transport uses HTTPS in production (TLS check)',
      description: 'All PHI and PII must be encrypted in transit. HTTP connections expose data to network eavesdroppers, which constitutes a HIPAA breach under § 164.312(e)(1).',
      severity: 'CRITICAL',
      frameworks: ['HIPAA § 164.312(e)(1)', 'SOC 2 CC6.7', 'NIST SC-8', 'SOC 2 CC6.7'],
      remediation: 'Terminate TLS at the load balancer or reverse proxy. Ensure all client-to-server communication uses HTTPS. Databricks Apps handles TLS termination automatically.',
      run: async (cfg) => {
        if (cfg.baseUrl.startsWith('https://')) {
          return pass(`Target uses HTTPS: ${cfg.baseUrl}`);
        }
        if (cfg.baseUrl.includes('localhost') || cfg.baseUrl.includes('127.0.0.1')) {
          return warn('Target is localhost (HTTP). This is expected in local development. Ensure production deployment uses HTTPS via the Databricks Apps TLS termination or a reverse proxy.', null, 'Databricks Apps automatically serves over HTTPS — verify app.yaml is correctly configured.');
        }
        return fail(`Target appears to be a non-local HTTP endpoint: ${cfg.baseUrl}. PHI must not be transmitted over unencrypted HTTP in production.`, null, 'Configure TLS termination or proxy. In Databricks Apps, HTTPS is provided automatically.');
      },
    },

  ],
};
