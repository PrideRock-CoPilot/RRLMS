/**
 * Suite 09 — Transport Security
 *
 * Compliance: HIPAA § 164.312(e)(1) Transmission Security
 *             HIPAA § 164.312(e)(2)(ii) Encryption in Transit
 *             NIST 800-53 SC-8 (Transmission Confidentiality and Integrity)
 *             SOC 2 CC6.7 (Encryption)
 *             PCI DSS 4.2 (Encryption over open networks)
 *
 * HIPAA requires that ePHI transmitted over electronic communications
 * networks be protected via encryption. This suite verifies TLS usage,
 * HSTS headers, HTTP→HTTPS redirect behavior, and that the application
 * does not offer any unencrypted endpoints in production.
 */

import { safeFetch, expectStatus, hasHeader, pass, fail, warn } from './_shared.mjs';

export default {
  id: '09-transport-security',
  name: 'Transport Security (TLS / HTTPS)',
  description: 'Verifies that all client-server communication is protected by TLS. In production, the app must use HTTPS exclusively. Databricks Apps provides automatic TLS termination — this suite confirms it is active and that no insecure endpoints exist.',
  frameworks: ['HIPAA § 164.312(e)(1)', 'HIPAA § 164.312(e)(2)(ii)', 'NIST SC-8', 'SOC 2 CC6.7', 'PCI DSS 4.2'],
  tests: [

    {
      id: 'TLS-001',
      name: 'Application served over HTTPS in production',
      description: 'All ePHI must be encrypted in transit. HTTPS must be used for all client-server communication. On Databricks Apps, TLS is terminated at the platform boundary.',
      severity: 'CRITICAL',
      frameworks: ['HIPAA § 164.312(e)(2)(ii)', 'SOC 2 CC6.7', 'NIST SC-8'],
      remediation: 'Deploy via Databricks Apps (which provides HTTPS automatically) or configure a TLS-terminating reverse proxy in front of the FastAPI server. Never expose port 3001 directly on a public network.',
      run: async (cfg) => {
        if (cfg.baseUrl.startsWith('https://')) {
          return pass(`Application is served over HTTPS: ${cfg.baseUrl}`);
        }
        const isLocalhost = cfg.baseUrl.includes('localhost') || cfg.baseUrl.includes('127.0.0.1');
        if (isLocalhost) {
          return warn('Testing against localhost over HTTP. This is expected for local development. Production deployment MUST use HTTPS.', null, 'Verify the Databricks Apps deployment is at an https:// URL.');
        }
        return fail(`Application appears to be served over plain HTTP at a non-local address: ${cfg.baseUrl}. All PHI must be encrypted in transit.`);
      },
    },

    {
      id: 'TLS-002',
      name: 'HTTP→HTTPS redirect in place (non-localhost)',
      description: 'If an HTTP version of the application is reachable, it must redirect to HTTPS. Allowing both HTTP and HTTPS means PHI could be transmitted unencrypted if a user types the URL without a scheme.',
      severity: 'HIGH',
      frameworks: ['HIPAA § 164.312(e)(1)', 'NIST SC-8'],
      remediation: 'Configure a 301 redirect from http:// to https:// at the load balancer or reverse proxy layer.',
      run: async (cfg) => {
        if (cfg.baseUrl.includes('localhost') || cfg.baseUrl.includes('127.0.0.1')) {
          return warn('Localhost target — HTTP→HTTPS redirect test not applicable to local development.');
        }
        if (!cfg.baseUrl.startsWith('https://')) {
          return warn('Target is already HTTP — redirect test not applicable. Run against the HTTPS production URL.');
        }
        // Try the HTTP variant of the URL
        const httpUrl = cfg.baseUrl.replace('https://', 'http://');
        try {
          const { res } = await safeFetch(httpUrl, { headers: {} }, 8000);
          if (!res) return warn('HTTP URL did not respond — may be blocked at the network layer (acceptable).');
          if ([301, 302, 307, 308].includes(res.status)) {
            const location = res.headers.get('location') ?? '';
            if (location.startsWith('https://')) return pass(`HTTP redirects to HTTPS: ${res.status} → ${location}`);
            return warn(`HTTP redirect present but target is not HTTPS: ${location}`);
          }
          if (res.status === 200) return fail('HTTP endpoint returns 200 without redirecting to HTTPS — unencrypted access is possible.');
          return pass(`HTTP URL returned ${res.status} — not serving content over HTTP.`);
        } catch {
          return warn('HTTP URL connection failed (connection refused / timeout) — port may be blocked.');
        }
      },
    },

    {
      id: 'TLS-003',
      name: 'HSTS header enforces HTTPS for future requests',
      description: 'HTTP Strict Transport Security (HSTS) tells browsers to always use HTTPS for this domain, even if the user types http://. Without HSTS, the first connection may be over HTTP before the redirect.',
      severity: 'HIGH',
      frameworks: ['HIPAA § 164.312(e)(1)', 'SOC 2 CC6.7', 'NIST SC-8'],
      remediation: 'Add Strict-Transport-Security: max-age=31536000; includeSubDomains to all HTTPS responses. Databricks Apps may set this automatically — verify with a response header inspection.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/health`, { headers: cfg.headers.anonymous });
        if (!res) return fail('Could not connect to server.');
        const hsts = res.headers.get('strict-transport-security');
        if (!cfg.baseUrl.startsWith('https://')) {
          if (hsts) return warn(`HSTS header present on HTTP — browsers ignore HSTS on HTTP (only valid on HTTPS). Header: "${hsts}"`);
          return warn('Target is HTTP — HSTS cannot be applied. Production must use HTTPS with HSTS.');
        }
        if (!hsts) return fail('HSTS header absent on HTTPS endpoint. Browsers may downgrade future connections.', null, 'Add Strict-Transport-Security: max-age=31536000; includeSubDomains');
        const maxAgeMatch = hsts.match(/max-age=(\d+)/i);
        const maxAge = maxAgeMatch ? parseInt(maxAgeMatch[1]) : 0;
        if (maxAge < 86400) return warn(`HSTS max-age is very short: ${maxAge}s. Recommend at least 31536000 (1 year).`);
        return pass(`HSTS header set: "${hsts}"`);
      },
    },

    {
      id: 'TLS-004',
      name: 'Application does not expose sensitive data in URL scheme checks',
      description: 'Verifies that the server correctly processes the X-Forwarded-Proto header for accurate scheme detection behind a proxy, and does not accidentally serve API responses over HTTP when HTTPS is expected.',
      severity: 'MEDIUM',
      frameworks: ['HIPAA § 164.312(e)(1)', 'NIST SC-8'],
      remediation: 'Configure the FastAPI app to trust X-Forwarded-Proto from the reverse proxy. Use ProxyHeadersMiddleware if behind a trusted proxy.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/health`, {
          headers: {
            ...cfg.headers.anonymous,
            'X-Forwarded-Proto': 'http',
            'X-Forwarded-For': '1.2.3.4',
          },
        });
        if (!res) return fail('Could not connect to server.');
        // Should still respond normally — the app should not downgrade based on this header
        if (expectStatus(res, 200)) return pass(`App responds correctly to X-Forwarded-Proto:http header — HTTP ${res.status}.`);
        return warn(`Unexpected status ${res.status} when X-Forwarded-Proto:http header is sent.`);
      },
    },

    {
      id: 'TLS-005',
      name: 'API responses do not contain embedded HTTP links (mixed content risk)',
      description: 'If API responses include http:// links to resources (images, scripts, iframes), a browser serving the page over HTTPS would flag mixed content. Attackers can intercept or tamper with mixed HTTP resources.',
      severity: 'MEDIUM',
      frameworks: ['HIPAA § 164.312(e)(1)', 'OWASP A05:2021'],
      remediation: 'Ensure all URLs embedded in API responses use https:// or protocol-relative (//) links. Scan the frontend for hardcoded http:// resource references.',
      run: async (cfg) => {
        const { res, body } = await safeFetch(`${cfg.baseUrl}/api/submissions`, { headers: cfg.headers.admin });
        if (!res || !expectStatus(res, 200)) return warn(`Could not retrieve submissions — HTTP ${res?.status}. Skipping link inspection.`);
        const bodyStr = JSON.stringify(body ?? '');
        const httpLinks = bodyStr.match(/http:\/\/(?!localhost|127\.0\.0\.1)[^\s"']+/g) ?? [];
        if (httpLinks.length > 0) {
          return warn(`${httpLinks.length} http:// link(s) found in API responses: ${httpLinks.slice(0, 3).join(', ')}`, `Links: ${httpLinks.join(', ')}`);
        }
        return pass('No embedded http:// links found in submission list response.');
      },
    },

    {
      id: 'TLS-006',
      name: 'API is reachable (baseline connectivity for TLS suite)',
      description: 'Basic connectivity check to ensure TLS suite results are meaningful.',
      severity: 'INFO',
      frameworks: [],
      remediation: 'Ensure the application is running and accessible at the configured base URL.',
      run: async (cfg) => {
        const { res, error } = await safeFetch(`${cfg.baseUrl}/api/health`, { headers: cfg.headers.anonymous });
        if (error) return fail(`Cannot reach server: ${error.message}`, null, 'Start the backend: npm run api');
        if (!res) return fail('No response from server.');
        return pass(`Server reachable at ${cfg.baseUrl} — HTTP ${res.status}.`);
      },
    },

  ],
};
