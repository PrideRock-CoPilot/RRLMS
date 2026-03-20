/**
 * Breadcrumbs: src > app > lib > rrlms-models > adminMappers
 * Purpose: Map admin configuration payloads into typed frontend records.
 * Public contract: Exports mapper functions for admin dashboard and configuration screens.
 */

import { mapAccessRequestRecord, mapUserAgreementRecord } from './accessMappers';
import type {
  AdminConfigData,
  AdminDropdownValue,
  AdminExportJobRecord,
  ApprovalPolicyRecord,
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

function mapUserSummary(value: unknown): UserSummary {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    name: asString(record.name),
    email: asString(record.email),
    role: asString(record.role),
  };
}

function mapAdminDropdownValue(value: unknown): AdminDropdownValue {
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

function mapHolidayCalendarRecord(value: unknown): HolidayCalendarRecord {
  const record = asRecord(value) ?? {};
  return {
    code: asString(record.code),
    marketState: asString(record.marketState),
    name: asString(record.name),
    dates: asNumber(record.dates),
    holidayDates: asStringArray(record.holidayDates),
  };
}

function mapRoleScopeRecord(value: unknown): RoleScopeRecord {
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

function mapNotificationRuleRecord(value: unknown): NotificationRuleRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    code: asString(record.code),
    trigger: asString(record.trigger),
    channel: asString(record.channel),
    recipients: asString(record.recipients),
  };
}

function mapNotificationEventRecord(value: unknown): NotificationEventRecord {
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

function mapApprovalPolicyRecord(value: unknown): ApprovalPolicyRecord {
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
    escalationTargets: asRecordArray(record.escalationTargets).map(
      (item) => (asRecord(item) ?? {}) as Record<string, string>,
    ),
    defaultDelegateTargets: asRecordArray(record.defaultDelegateTargets).map(
      (item) => (asRecord(item) ?? {}) as Record<string, string>,
    ),
    isActive: asBoolean(record.isActive, true),
  };
}

function mapAdminExportJobRecord(value: unknown): AdminExportJobRecord {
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

function mapSlaProfileRecord(value: unknown): SlaProfileRecord {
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

function mapDirectoryUserRecord(value: unknown): DirectoryUserRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    displayName: asString(record.displayName),
    email: asString(record.email),
    userName: asString(record.userName),
    groups: asStringArray(record.groups),
  };
}

function mapDirectoryGroupRecord(value: unknown): DirectoryGroupRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    displayName: asString(record.displayName),
  };
}

function mapRoleAssignmentRecord(value: unknown): RoleAssignmentRecord {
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

export function mapAdminConfigData(value: unknown): AdminConfigData {
  const record = asRecord(value) ?? {};
  const dropdownsRecord = asRecord(record.dropdowns) ?? {};
  const dropdowns = Object.fromEntries(
    Object.entries(dropdownsRecord).map(([key, entries]) => [
      key,
      asRecordArray(entries).map(mapAdminDropdownValue),
    ]),
  ) as Record<string, AdminDropdownValue[]>;
  return {
    users: asRecordArray(record.users).map(mapUserSummary),
    dropdowns,
    holidayCalendars: asRecordArray(record.holidayCalendars).map(mapHolidayCalendarRecord),
    roleScopes: asRecordArray(record.roleScopes).map(mapRoleScopeRecord),
    roleAssignments: asRecordArray(record.roleAssignments).map(mapRoleAssignmentRecord),
    accessRequests: asRecordArray(record.accessRequests).map(mapAccessRequestRecord),
    userAgreements: asRecordArray(record.userAgreements).map(mapUserAgreementRecord),
    directoryUsers: asRecordArray(record.directoryUsers).map(mapDirectoryUserRecord),
    directoryGroups: asRecordArray(record.directoryGroups).map(mapDirectoryGroupRecord),
    approvalPolicies: asRecordArray(record.approvalPolicies).map(mapApprovalPolicyRecord),
    notificationRules: asRecordArray(record.notificationRules).map(mapNotificationRuleRecord),
    notificationEvents: asRecordArray(record.notificationEvents).map(
      mapNotificationEventRecord,
    ),
    exportJobs: asRecordArray(record.exportJobs).map(mapAdminExportJobRecord),
    slaProfiles: asRecordArray(record.slaProfiles).map(mapSlaProfileRecord),
    availableRoles: asStringArray(record.availableRoles),
    availableNotificationTriggers: asStringArray(record.availableNotificationTriggers),
    availableNotificationChannels: asStringArray(record.availableNotificationChannels),
  };
}
