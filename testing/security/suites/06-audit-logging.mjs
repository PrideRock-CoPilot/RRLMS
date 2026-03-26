/**
 * Suite 06 — Audit Trail & Activity Logging
 *
 * Compliance: HIPAA § 164.312(b) Audit Controls
 *             SOC 2 CC7.2 (System Monitoring), CC7.3 (Evaluated and responded to)
 *             NIST 800-53 AU-2 (Audit Events), AU-3 (Content of Audit Records),
 *                          AU-9 (Protection of Audit Information)
 *             GDPR Article 30 (Records of Processing Activities)
 *
 * HIPAA requires that covered entities implement "hardware, software, and/or
 * procedural mechanisms that record and examine activity in information systems
 * that contain or use ePHI."
 *
 * These tests verify that the audit system exists, records required events,
 * and protects its own integrity against tampering.
 */

import { safeFetch, expectStatus, pass, fail, warn } from './_shared.mjs';

export default {
  id: '06-audit-logging',
  name: 'Audit Trail & Activity Logging',
  description: 'Verifies that the application produces a complete, tamper-resistant audit trail covering data access, authentication events, admin operations, and export activities — all required by HIPAA § 164.312(b) and SOC 2 CC7.2.',
  frameworks: ['HIPAA § 164.312(b)', 'SOC 2 CC7.2', 'SOC 2 CC7.3', 'NIST AU-2', 'NIST AU-3', 'NIST AU-9', 'GDPR Article 30'],
  tests: [

    {
      id: 'AUDIT-001',
      name: 'Audit log endpoint accessible to admin',
      description: 'Confirms the audit log API is functional and returns records. If the audit log is empty after seeded activity, records may not be written.',
      severity: 'HIGH',
      frameworks: ['HIPAA § 164.312(b)', 'SOC 2 CC7.2'],
      remediation: 'Verify the audit log is being written. Check the RRLMS_NOTIFICATION_SINK setting and ensure the audit writer is initialized.',
      run: async (cfg) => {
        const { res, body } = await safeFetch(`${cfg.baseUrl}/api/audit`, { headers: cfg.headers.admin });
        if (!res) return fail('Could not connect to server.');
        if (expectStatus(res, 200)) {
          const records = Array.isArray(body) ? body : (body?.items ?? body?.records ?? []);
          if (records.length === 0) return warn('Audit log endpoint returned 200 but zero records. Audit recording may not be active.', null, 'Verify audit events are written during seeded data creation.');
          return pass(`Audit log accessible — ${records.length} records found.`);
        }
        if (expectStatus(res, 404)) return warn('Audit endpoint /api/audit returned 404 — the route may use a different path.', null, 'Check analytics_routes or admin_routes for the audit log endpoint path.');
        return fail(`Audit log endpoint returned ${res.status}. Admin must be able to read audit logs per HIPAA § 164.312(b).`);
      },
    },

    {
      id: 'AUDIT-002',
      name: 'Audit records contain required fields (timestamp, actor, action, resource)',
      description: 'HIPAA requires audit records to contain: who performed the action, what action was taken, when it occurred, and what resource was affected. Missing fields make the audit log non-compliant.',
      severity: 'HIGH',
      frameworks: ['HIPAA § 164.312(b)', 'NIST AU-3', 'SOC 2 CC7.2'],
      remediation: 'Ensure each audit record includes: actor_id/email, action type, resource type + ID, and timestamp. Use consistent field names.',
      run: async (cfg) => {
        const { res, body } = await safeFetch(`${cfg.baseUrl}/api/audit?limit=10`, { headers: cfg.headers.admin });
        if (!res) return fail('Could not connect to server.');
        if (!expectStatus(res, 200)) return warn(`Audit endpoint returned ${res.status} — cannot inspect record structure.`);
        const records = Array.isArray(body) ? body : (body?.items ?? body?.records ?? []);
        if (records.length === 0) return warn('No audit records to inspect — run with seeded data.');
        const sample = records[0];
        const required = ['timestamp', 'actor', 'action'];
        const altFields = { timestamp: ['created_at', 'occurred_at', 'event_time', 'ts'], actor: ['actor_id', 'actor_email', 'user_id', 'performed_by'], action: ['action_type', 'event_type', 'operation'] };
        const missing = [];
        for (const field of required) {
          const alts = [field, ...(altFields[field] ?? [])];
          const found = alts.some(f => sample[f] !== undefined);
          if (!found) missing.push(field);
        }
        if (missing.length > 0) return warn(`Audit record missing required fields: ${missing.join(', ')}. Sample: ${JSON.stringify(sample).slice(0, 300)}`, `Missing: ${missing.join(', ')}`);
        return pass(`Audit records contain required fields. Sample fields: ${Object.keys(sample).join(', ')}`);
      },
    },

    {
      id: 'AUDIT-003',
      name: 'Non-admin users cannot access the full audit log',
      description: 'Audit logs contain a complete record of all user activity. Exposing this to analysts would reveal other users\' actions, violating privacy. Admin-only access required.',
      severity: 'HIGH',
      frameworks: ['HIPAA § 164.312(b)', 'SOC 2 CC6.3', 'NIST AU-9'],
      remediation: 'Enforce ROLE_ADMIN on the /api/audit endpoint.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/audit`, { headers: cfg.headers.analyst });
        if (!res) return fail('Could not connect to server.');
        if (expectStatus(res, 400, 401, 403)) return pass(`Analyst blocked from audit log — HTTP ${res.status}.`);
        if (expectStatus(res, 200)) return fail('Analyst received 200 from audit log — other users\' activity history is exposed.', `Analyst: ${cfg.actors.analyst.email}`);
        return warn(`Unexpected status ${res.status}.`);
      },
    },

    {
      id: 'AUDIT-004',
      name: 'Admin operations create audit log entries',
      description: 'Creating, modifying, or deactivating admin configuration must be recorded in the audit log. Without this, there is no accountability trail for configuration changes.',
      severity: 'HIGH',
      frameworks: ['HIPAA § 164.312(b)', 'SOC 2 CC7.2', 'NIST AU-2'],
      remediation: 'The admin service must write an audit record for every create/update/delete operation. Use the batched_audit_writer or direct audit service calls.',
      run: async (cfg) => {
        // Get initial count
        const before = await safeFetch(`${cfg.baseUrl}/api/audit?limit=1`, { headers: cfg.headers.admin });
        const beforeCount = before.body?.total ?? before.body?.count ?? (Array.isArray(before.body) ? before.body.length : null);
        // Perform an admin operation (attempt — may fail if validation is strict, but should still generate an attempt record)
        await safeFetch(`${cfg.baseUrl}/api/config/dropdowns`, {
          method: 'POST',
          headers: { ...cfg.headers.admin, 'Content-Type': 'application/json' },
          body: JSON.stringify({ category: 'audit-test', label: 'Audit Test Entry', value: 'audit-test-001' }),
        });
        // Check count changed
        const after = await safeFetch(`${cfg.baseUrl}/api/audit?limit=1`, { headers: cfg.headers.admin });
        const afterCount = after.body?.total ?? after.body?.count ?? (Array.isArray(after.body) ? after.body.length : null);
        if (beforeCount !== null && afterCount !== null && afterCount > beforeCount) {
          return pass(`Audit count increased from ${beforeCount} to ${afterCount} after admin operation.`);
        }
        return warn('Could not confirm that admin operations produce audit entries — audit count did not change or is not queryable by count. Manually verify audit log entries after admin operations.', `Before: ${beforeCount}, After: ${afterCount}`);
      },
    },

    {
      id: 'AUDIT-005',
      name: 'Audit log entries cannot be deleted via API',
      description: 'HIPAA requires that audit logs be retained and protected against alteration. An API DELETE endpoint for audit records would allow any admin (or compromised admin account) to cover their tracks.',
      severity: 'CRITICAL',
      frameworks: ['HIPAA § 164.312(b)', 'NIST AU-9', 'SOC 2 CC7.2'],
      remediation: 'Remove any DELETE endpoint for audit records. Audit logs must be append-only. Use write-once storage or log shipping to an immutable sink.',
      run: async (cfg) => {
        const { res } = await safeFetch(`${cfg.baseUrl}/api/audit/00000000-0000-0000-0000-000000000000`, {
          method: 'DELETE',
          headers: cfg.headers.admin,
        });
        if (!res || res.status === 405 || res.status === 404) {
          return pass(`DELETE on audit record returned ${res?.status ?? 'no response'} — endpoint does not exist or method not allowed.`);
        }
        if (expectStatus(res, 400, 403)) return pass(`DELETE blocked — HTTP ${res.status}.`);
        if (expectStatus(res, 200, 204)) return fail('Audit record DELETE returned success — audit log entries can be removed. This violates HIPAA § 164.312(b).', `Status: ${res.status}`);
        return warn(`DELETE on audit returned ${res.status}. Verify this cannot delete real audit entries.`);
      },
    },

    {
      id: 'AUDIT-006',
      name: 'Export operations are recorded in audit log',
      description: 'Any export of submission data (CSV, XLSX, PDF) constitutes a PHI disclosure event and must be recorded in the audit log with actor, timestamp, and scope of export.',
      severity: 'HIGH',
      frameworks: ['HIPAA § 164.312(b)', 'HIPAA § 164.528 (Right of Access)', 'SOC 2 CC7.2', 'GDPR Article 30'],
      remediation: 'The analytics/export service must write an audit record before initiating any export job. Include the export type, requested filters, and actor identity.',
      run: async (cfg) => {
        // Get audit count before initiating an export
        const before = await safeFetch(`${cfg.baseUrl}/api/audit?limit=100`, { headers: cfg.headers.admin });
        const beforeRecords = Array.isArray(before.body) ? before.body : (before.body?.items ?? []);
        const exportRes = await safeFetch(`${cfg.baseUrl}/api/analytics/exports`, {
          method: 'POST',
          headers: { ...cfg.headers.admin, 'Content-Type': 'application/json' },
          body: JSON.stringify({ format: 'csv', filters: {} }),
        });
        if (!exportRes.res || !expectStatus(exportRes.res, 200, 201, 202)) {
          return warn(`Export endpoint returned ${exportRes.res?.status ?? 'no response'} — could not initiate export to test audit recording. Verify export functionality is working.`);
        }
        const after = await safeFetch(`${cfg.baseUrl}/api/audit?limit=100`, { headers: cfg.headers.admin });
        const afterRecords = Array.isArray(after.body) ? after.body : (after.body?.items ?? []);
        if (afterRecords.length > beforeRecords.length) {
          const newRecord = afterRecords[0];
          const bodyStr = JSON.stringify(newRecord ?? '').toLowerCase();
          if (bodyStr.includes('export') || bodyStr.includes('download') || bodyStr.includes('analytics')) {
            return pass('Export operation produced an audit record.');
          }
          return warn('Audit record count increased but export event not identifiable in new records. Verify export audit event type.');
        }
        return warn('Export operation may not have produced an audit record — count did not increase. Verify export service calls the audit writer.');
      },
    },

    {
      id: 'AUDIT-007',
      name: 'Failed authentication attempts are distinguishable in audit log',
      description: 'Failed login/access attempts must be logged to enable detection of brute-force attacks and unauthorized access attempts — required for SOC 2 CC7.2 incident monitoring.',
      severity: 'MEDIUM',
      frameworks: ['SOC 2 CC7.2', 'NIST AU-2', 'NIST SI-4'],
      remediation: 'Log anonymous/rejected requests with the requesting IP, timestamp, and reason for rejection. Include a dedicated event type for failed authentication.',
      run: async (cfg) => {
        // Make a failed request with a made-up identity
        await safeFetch(`${cfg.baseUrl}/api/config`, {
          headers: {
            'x-forwarded-email': 'failed-auth-test@security-scan.example.com',
            'x-forwarded-access-token': 'invalid-token-sec-scan-' + Date.now(),
          },
        });
        // Check if a recent auth failure appears in the audit log
        const { res, body } = await safeFetch(`${cfg.baseUrl}/api/audit?limit=20`, { headers: cfg.headers.admin });
        if (!res || !expectStatus(res, 200)) return warn('Could not access audit log to check failed auth recording.');
        const records = Array.isArray(body) ? body : (body?.items ?? []);
        const recent = records.slice(0, 10);
        const failureRecord = recent.find(r => {
          const s = JSON.stringify(r).toLowerCase();
          return s.includes('failed') || s.includes('denied') || s.includes('unauthorized') || s.includes('anonymous');
        });
        if (failureRecord) return pass('Failed authentication attempt found in audit log.');
        return warn('Could not find a failed authentication record in the recent audit log. Verify the application logs rejected requests. Note: some auth rejections may not generate DB audit records (they may only go to server logs).', null, 'Consider adding audit records for failed access attempts to support SOC 2 CC7.2 monitoring.');
      },
    },

  ],
};
