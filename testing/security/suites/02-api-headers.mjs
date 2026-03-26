/**
 * Suite 02 — HTTP Security Headers
 *
 * Compliance: OWASP A05:2021 Security Misconfiguration
 *             NIST 800-53 SC-8 (Transmission Confidentiality & Integrity)
 *             SOC 2 CC6.6 (Boundary protection)
 *             HIPAA § 164.312(e)(1) Transmission Security
 *
 * Checks that the application sets the correct HTTP security headers on API
 * and HTML responses to prevent a class of browser-based attacks: clickjacking,
 * MIME sniffing, XSS, and information disclosure about the server.
 */

import { safeFetch, hasHeader, pass, fail, warn } from './_shared.mjs';

export default {
  id: '02-api-headers',
  name: 'HTTP Security Headers',
  description: 'Checks for the presence and correctness of HTTP security response headers on API and frontend routes. Missing headers enable clickjacking, MIME-type sniffing, and other client-side attack vectors.',
  frameworks: ['OWASP A05:2021', 'NIST SC-8', 'SOC 2 CC6.6', 'HIPAA § 164.312(e)(1)'],
  tests: [

    {
      id: 'HDR-001',
      name: 'X-Content-Type-Options: nosniff present on API responses',
      description: 'Prevents browsers from MIME-sniffing a response away from the declared content-type. Without this, a malicious file upload could be executed as script.',
      severity: 'MEDIUM',
      frameworks: ['OWASP A05:2021', 'NIST SC-28'],
      remediation: 'Add X-Content-Type-Options: nosniff to all responses via FastAPI middleware or a custom response handler.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/health`, { headers: cfg.headers.admin });
        if (!res) return fail('Could not connect to server.');
        if (hasHeader(res, 'x-content-type-options', 'nosniff')) return pass('X-Content-Type-Options: nosniff is set.');
        const val = res.headers.get('x-content-type-options');
        return warn(`X-Content-Type-Options header is ${val ? `"${val}" (not "nosniff")` : 'absent'}.`, null, 'Add middleware: response.headers["X-Content-Type-Options"] = "nosniff"');
      },
    },

    {
      id: 'HDR-002',
      name: 'X-Frame-Options or CSP frame-ancestors present',
      description: 'Prevents the application from being embedded in an iframe on another domain, blocking clickjacking attacks that could trick users into submitting or approving PHI-related actions.',
      severity: 'HIGH',
      frameworks: ['OWASP A05:2021', 'SOC 2 CC6.6'],
      remediation: 'Set X-Frame-Options: DENY or include frame-ancestors in Content-Security-Policy.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/`, { headers: cfg.headers.admin });
        if (!res) return fail('Could not connect to frontend.');
        const xfo = res.headers.get('x-frame-options');
        const csp = res.headers.get('content-security-policy') ?? '';
        if (xfo) return pass(`X-Frame-Options: ${xfo} is set.`);
        if (csp.includes('frame-ancestors')) return pass(`CSP frame-ancestors policy is set.`);
        return warn('Neither X-Frame-Options nor CSP frame-ancestors is set. Clickjacking protection is absent.', null, 'Add X-Frame-Options: DENY via middleware, or include frame-ancestors \'none\' in CSP.');
      },
    },

    {
      id: 'HDR-003',
      name: 'Server version not disclosed in response headers',
      description: 'The Server header (and X-Powered-By) should not disclose software versions. Version disclosure helps attackers identify vulnerable software components.',
      severity: 'LOW',
      frameworks: ['OWASP A05:2021', 'NIST SI-2'],
      remediation: 'Configure Uvicorn/FastAPI to suppress or override the Server header. Set server_header=False in uvicorn.run().',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/health`, { headers: cfg.headers.anonymous });
        if (!res) return fail('Could not connect to server.');
        const server = res.headers.get('server') ?? '';
        const poweredBy = res.headers.get('x-powered-by') ?? '';
        const versionPattern = /[\d]+\.[\d]+/;
        if (versionPattern.test(server) || versionPattern.test(poweredBy)) {
          return warn(`Server version disclosed: Server="${server}" X-Powered-By="${poweredBy}".`, null, 'Suppress version in server header.');
        }
        return pass(`Server header does not expose version numbers. Server="${server}"`);
      },
    },

    {
      id: 'HDR-004',
      name: 'Cache-Control: no-store on sensitive API endpoints',
      description: 'Sensitive data endpoints must not be cached by proxies or browsers. PHI in a cached response could be read by another user on a shared machine.',
      severity: 'HIGH',
      frameworks: ['HIPAA § 164.312(a)(1)', 'OWASP A05:2021', 'NIST SC-28'],
      remediation: 'Set Cache-Control: no-store, no-cache on all API responses that return PHI or PII.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/submissions`, { headers: cfg.headers.admin });
        if (!res) return fail('Could not connect to server.');
        const cc = res.headers.get('cache-control') ?? '';
        if (cc.toLowerCase().includes('no-store') || cc.toLowerCase().includes('no-cache')) {
          return pass(`Cache-Control is set: "${cc}"`);
        }
        return warn(`Cache-Control header is "${cc || '(absent)'}". Sensitive API responses may be cached.`, `Header value: "${cc}"`, 'Add Cache-Control: no-store to API middleware.');
      },
    },

    {
      id: 'HDR-005',
      name: 'Content-Security-Policy present on HTML responses',
      description: 'CSP restricts the sources from which scripts, styles, and other resources can be loaded. Without CSP, any injected script would run with full application context and access to PHI.',
      severity: 'HIGH',
      frameworks: ['OWASP A05:2021', 'SOC 2 CC6.6'],
      remediation: 'Define and serve a Content-Security-Policy header on all HTML responses.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/`, { headers: cfg.headers.admin });
        if (!res) return fail('Could not reach frontend (/).');
        const csp = res.headers.get('content-security-policy');
        if (csp) return pass(`CSP header is present: "${csp.slice(0, 120)}…"`);
        return warn('Content-Security-Policy header is absent from HTML responses.', null, 'Add a CSP policy via middleware or the static file server configuration.');
      },
    },

    {
      id: 'HDR-006',
      name: 'Referrer-Policy set to limit referrer leakage',
      description: 'Without a Referrer-Policy, the full URL (which may include PHI identifiers) could be sent to third-party resources.',
      severity: 'MEDIUM',
      frameworks: ['HIPAA § 164.312(a)(1)', 'GDPR Article 25'],
      remediation: 'Set Referrer-Policy: no-referrer or strict-origin-when-cross-origin.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/`, { headers: cfg.headers.admin });
        if (!res) return fail('Could not reach frontend.');
        const rp = res.headers.get('referrer-policy');
        if (rp) return pass(`Referrer-Policy is set: "${rp}"`);
        return warn('Referrer-Policy header is absent.', null, 'Add Referrer-Policy: strict-origin-when-cross-origin to HTML responses.');
      },
    },

    {
      id: 'HDR-007',
      name: 'CORS allows_origins restricted (not wildcard)',
      description: 'A wildcard CORS policy (Access-Control-Allow-Origin: *) would allow any website to make authenticated API requests on behalf of a logged-in user, leaking PHI to attacker-controlled origins.',
      severity: 'HIGH',
      frameworks: ['OWASP A05:2021', 'SOC 2 CC6.6', 'HIPAA § 164.312(e)(1)'],
      remediation: 'Set CORS allow_origins to the specific known origin(s) of the frontend, never "*".',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/health`, {
          headers: { ...cfg.headers.anonymous, 'Origin': 'https://evil.attacker.example.com' },
        });
        if (!res) return fail('Could not connect to server.');
        const acao = res.headers.get('access-control-allow-origin');
        if (!acao) return pass('No CORS header returned for unknown origin — cross-origin policy is restrictive.');
        if (acao === '*') return fail(`CORS wildcard detected: Access-Control-Allow-Origin: *. Any origin can make authenticated requests.`, `ACAO header: ${acao}`, 'Remove the wildcard and set explicit allowed origins.');
        if (acao === 'https://evil.attacker.example.com') return fail(`CORS reflects arbitrary Origin — any origin is allowed.`, `Reflected: ${acao}`, 'Do not reflect the Origin header; use an explicit allowlist.');
        return pass(`CORS origin is controlled: "${acao}"`);
      },
    },

    {
      id: 'HDR-008',
      name: 'CORS does not include credentials with wildcard',
      description: 'Access-Control-Allow-Credentials: true combined with a wildcard origin would allow cross-origin requests to include cookies or auth headers from any website.',
      severity: 'HIGH',
      frameworks: ['OWASP A05:2021', 'SOC 2 CC6.6'],
      remediation: 'Never combine Access-Control-Allow-Origin: * with Access-Control-Allow-Credentials: true.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/health`, {
          headers: { ...cfg.headers.anonymous, 'Origin': 'https://evil.attacker.example.com' },
        });
        if (!res) return fail('Could not connect to server.');
        const acao = res.headers.get('access-control-allow-origin');
        const acac = res.headers.get('access-control-allow-credentials');
        if (acao === '*' && acac === 'true') {
          return fail(`Dangerous CORS: wildcard origin + credentials=true. Browsers will reject this but it indicates a misconfiguration.`);
        }
        return pass('CORS credentials are not combined with a wildcard origin.');
      },
    },

    {
      id: 'HDR-009',
      name: 'Strict-Transport-Security (HSTS) present (production check)',
      description: 'HSTS forces browsers to use HTTPS. Without it, a network attacker could downgrade a connection to HTTP and intercept PHI in transit.',
      severity: 'HIGH',
      frameworks: ['HIPAA § 164.312(e)(1)', 'NIST SC-8', 'SOC 2 CC6.7'],
      remediation: 'Add Strict-Transport-Security: max-age=31536000; includeSubDomains to all HTTPS responses.',
      run: async (cfg) => {
        const isHttps = cfg.baseUrl.startsWith('https://');
        const { res } = await safeFetch(`${cfg.baseUrl}/api/health`, { headers: cfg.headers.anonymous });
        if (!res) return fail('Could not connect to server.');
        const hsts = res.headers.get('strict-transport-security');
        if (!isHttps) {
          return warn(`Target is HTTP, not HTTPS. HSTS cannot be set on non-TLS connections. ${hsts ? `(header present but ineffective)` : '(header absent)'}`, null, 'Serve the application over HTTPS in production and add HSTS.');
        }
        if (hsts) return pass(`HSTS header is set: "${hsts}"`);
        return fail('HSTS header is absent on an HTTPS endpoint. Downgrade attacks are possible.', null, 'Add Strict-Transport-Security: max-age=31536000; includeSubDomains to all responses.');
      },
    },

  ],
};
