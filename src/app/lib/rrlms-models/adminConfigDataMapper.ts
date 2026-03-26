/**
 * Breadcrumbs: src > app > lib > rrlms-models > admin config data mapper
 * Purpose: Map admin configuration payloads into typed frontend records for configuration screens.
 * Public contract: Exports the admin configuration mapper used by the admin model facade.
 */

import { mapAccessRequestRecord, mapUserAgreementRecord } from './accessMappers';
import type {
  AdminConfigData,
  AdminDropdownValue,
} from './adminTypes';
import {
  asRecord,
  asRecordArray,
  asStringArray,
} from './valueCoercion';
import {
  mapAdminDropdownValue,
  mapAdminExportJobRecord,
  mapApprovalPolicyRecord,
  mapDirectoryGroupRecord,
  mapDirectoryUserRecord,
  mapHolidayCalendarRecord,
  mapNotificationEventRecord,
  mapNotificationRuleRecord,
  mapRoleAssignmentRecord,
  mapRoleScopeRecord,
  mapSlaProfileRecord,
  mapUserSummary,
} from './adminRecordMappers';

// Section: admin configuration mapper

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
