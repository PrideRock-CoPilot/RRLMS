/**
 * Breadcrumbs: src > app > lib > rrlms-models > admin record mappers
 * Purpose: Map individual admin configuration payload records into typed frontend models.
 * Public contract: Exports record-level mapper helpers used by the admin configuration data mapper.
 */

import type {
  AdminDropdownValue,
  AdminExportJobRecord,
  ApprovalHistoryRecord,
  ApprovalPolicyRecord,
  AuditEventRecord,
  DirectoryGroupRecord,
  DirectoryUserRecord,
  HolidayCalendarRecord,
  NotificationEventRecord,
  NotificationRuleRecord,
  RoleAssignmentRecord,
  RoleScopeRecord,
  SlaProfileRecord,
  UserSummary,
} from './adminTypes';
import {
  asBoolean,
  asNullableString,
  asNumber,
  asRecord,
  asRecordArray,
  asString,
  asStringArray,
} from './valueCoercion';

// Section: individual admin record mappers

export function mapUserSummary(value: unknown): UserSummary {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    name: asString(record.name),
    email: asString(record.email),
    role: asString(record.role),
  };
}

export function mapAdminDropdownValue(value: unknown): AdminDropdownValue {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    value: asString(record.value),
    startDate: asString(record.startDate),
    endDate: asNullableString(record.endDate),
    createdBy: asString(record.createdBy),
    createdAt: asString(record.createdAt),
  };
}

export function mapHolidayCalendarRecord(value: unknown): HolidayCalendarRecord {
  const record = asRecord(value) ?? {};
  return {
    code: asString(record.code),
    marketState: asString(record.marketState),
    name: asString(record.name),
    dates: asNumber(record.dates),
    holidayDates: asStringArray(record.holidayDates),
  };
}

export function mapRoleScopeRecord(value: unknown): RoleScopeRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    principal: asString(record.principal),
    role: asString(record.role),
    lob: asString(record.lob, '-'),
    state: asString(record.state, '-'),
    submissionState: asString(record.submissionState, '-'),
  };
}

export function mapNotificationRuleRecord(value: unknown): NotificationRuleRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    code: asString(record.code),
    trigger: asString(record.trigger),
    channel: asString(record.channel),
    recipients: asString(record.recipients),
  };
}

export function mapNotificationEventRecord(value: unknown): NotificationEventRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    trigger: asString(record.trigger),
    channel: asString(record.channel),
    recipients: asString(record.recipients),
    status: asString(record.status),
    attempts: asNumber(record.attempts),
    relatedEntity: asString(record.relatedEntity),
    createdAt: asString(record.createdAt),
    sentAt: asNullableString(record.sentAt),
    errorMessage: asString(record.errorMessage),
  };
}

export function mapApprovalPolicyRecord(value: unknown): ApprovalPolicyRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    code: asString(record.code),
    name: asString(record.name),
    description: asString(record.description),
    approvalMode: asString(record.approvalMode, 'SEQUENTIAL'),
    anyActivationStrategy: asString(record.anyActivationStrategy, 'ALL_AT_ONCE'),
    minimumApprovals: asNumber(record.minimumApprovals, 1),
    reminderDelayDays: asNumber(record.reminderDelayDays),
    reminderIntervalDays: asNumber(record.reminderIntervalDays),
    escalationDelayDays: asNumber(record.escalationDelayDays),
    reminderDelayUnit: asString(record.reminderDelayUnit, 'BUSINESS_DAYS'),
    reminderIntervalUnit: asString(record.reminderIntervalUnit, 'BUSINESS_DAYS'),
    escalationDelayUnit: asString(record.escalationDelayUnit, 'BUSINESS_DAYS'),
    escalationTargets: asRecordArray(record.escalationTargets).map(
      (item) => (asRecord(item) ?? {}) as Record<string, string>,
    ),
    defaultDelegateTargets: asRecordArray(record.defaultDelegateTargets).map(
      (item) => (asRecord(item) ?? {}) as Record<string, string>,
    ),
    isActive: asBoolean(record.isActive, true),
  };
}

export function mapAdminExportJobRecord(value: unknown): AdminExportJobRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    requestedAt: asString(record.requestedAt),
    type: asString(record.type),
    format: asString(record.format),
    status: asString(record.status),
    runs: asNumber(record.runs),
    requestedBy: asString(record.requestedBy),
    downloadUrl: asString(record.downloadUrl),
  };
}

export function mapSlaProfileRecord(value: unknown): SlaProfileRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    code: asString(record.code),
    name: asString(record.name),
    description: asString(record.description),
    active: asBoolean(record.active),
    reviewDays: asNumber(record.reviewDays),
    submissionDays: asNumber(record.submissionDays),
  };
}

export function mapDirectoryUserRecord(value: unknown): DirectoryUserRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    displayName: asString(record.displayName),
    email: asString(record.email),
    userName: asString(record.userName),
    groups: asStringArray(record.groups),
  };
}

export function mapDirectoryGroupRecord(value: unknown): DirectoryGroupRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    displayName: asString(record.displayName),
  };
}

export function mapRoleAssignmentRecord(value: unknown): RoleAssignmentRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    assignmentType: asString(record.assignmentType),
    principalIdentifier: asString(record.principalIdentifier),
    roleName: asString(record.roleName),
    effectiveFrom: asString(record.effectiveFrom),
    effectiveUntil: asNullableString(record.effectiveUntil),
    reason: asString(record.reason),
    createdBy: asString(record.createdBy),
    createdAt: asString(record.createdAt),
    isActive: asBoolean(record.isActive),
  };
}

export function mapApprovalHistoryRecord(value: unknown): ApprovalHistoryRecord {
  const record = asRecord(value) ?? {};
  const status = asString(record.approval_status);
  return {
    id: asString(record.id),
    submissionId: asString(record.submission_id),
    reportName: asString(record.report_name),
    stepName: asString(record.step_name),
    approverName: asString(record.approver_name),
    approverRole: asString(record.approver_role),
    approvalStatus: (status === 'Approved' || status === 'Rejected' || status === 'Pending') ? status : 'Pending',
    comments: asString(record.comments),
    approvedAt: asNullableString(record.approved_at),
    createdAt: asString(record.created_at),
  };
}

export function mapAuditEventRecord(value: unknown): AuditEventRecord {
  const record = asRecord(value) ?? {};
  return {
    timestamp: asString(record.timestamp),
    entity: asString(record.entity),
    action: asString(record.action),
    actor: asString(record.actor),
    reason: asString(record.reason),
    comments: asString(record.comments),
  };
}
