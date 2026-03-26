/**
 * Breadcrumbs: src > app > lib > rrlms-models > adminMappers
 * Purpose: Map admin configuration payloads into typed frontend records.
 * Public contract: Exports mapper functions for admin dashboard and configuration screens.
 */
// Section: admin mapper facade

export { mapAdminConfigData } from './adminConfigDataMapper';

export { mapApprovalHistoryRecord, mapAuditEventRecord } from './adminRecordMappers';

import type { ApprovalHistoryRecord, AuditEventRecord } from './adminTypes';
import { mapApprovalHistoryRecord, mapAuditEventRecord } from './adminRecordMappers';
import { asRecord, asRecordArray } from './valueCoercion';

export function mapApprovalHistoryData(value: unknown): ApprovalHistoryRecord[] {
  return asRecordArray(value).map(mapApprovalHistoryRecord);
}

export function mapAuditLogData(value: unknown): AuditEventRecord[] {
  const record = asRecord(value) ?? {};
  return asRecordArray(record.events).map(mapAuditEventRecord);
}
