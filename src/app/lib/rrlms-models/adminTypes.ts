/**
 * Breadcrumbs: src > app > lib > rrlms-models > adminTypes
 * Purpose: Define admin configuration model shapes used by the setup and governance screens.
 * Public contract: Exports admin-facing frontend types consumed by admin pages and API clients.
 */

import type { AccessRequestRecord, UserAgreementRecord } from './accessTypes';

// Section: admin configuration types

export type UserSummary = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type AdminDropdownValue = {
  id: string;
  value: string;
  startDate: string;
  endDate: string | null;
  createdBy: string;
  createdAt: string;
};

export type HolidayCalendarRecord = {
  code: string;
  marketState: string;
  name: string;
  dates: number;
  holidayDates: string[];
};

export type RoleScopeRecord = {
  id: string;
  principal: string;
  role: string;
  lob: string;
  state: string;
  submissionState: string;
};

export type NotificationRuleRecord = {
  id: string;
  code: string;
  trigger: string;
  channel: string;
  recipients: string;
};

export type NotificationEventRecord = {
  id: string;
  trigger: string;
  channel: string;
  recipients: string;
  status: string;
  attempts: number;
  relatedEntity: string;
  createdAt: string;
  sentAt: string | null;
  errorMessage: string;
};

export type ApprovalPolicyRecord = {
  id: string;
  code: string;
  name: string;
  description: string;
  approvalMode: string;
  anyActivationStrategy: string;
  minimumApprovals: number;
  reminderDelayDays: number;
  reminderIntervalDays: number;
  escalationDelayDays: number;
  reminderDelayUnit: string;
  reminderIntervalUnit: string;
  escalationDelayUnit: string;
  escalationTargets: Array<Record<string, string>>;
  defaultDelegateTargets: Array<Record<string, string>>;
  isActive: boolean;
};

export type AdminExportJobRecord = {
  id: string;
  requestedAt: string;
  type: string;
  format: string;
  status: string;
  runs: number;
  requestedBy: string;
  downloadUrl: string;
};

export type SlaProfileRecord = {
  id: string;
  code: string;
  name: string;
  description: string;
  active: boolean;
  reviewDays: number;
  submissionDays: number;
};

export type DirectoryUserRecord = {
  id: string;
  displayName: string;
  email: string;
  userName: string;
  groups: string[];
};

export type DirectoryGroupRecord = {
  id: string;
  displayName: string;
};

export type RoleAssignmentRecord = {
  id: string;
  assignmentType: string;
  principalIdentifier: string;
  roleName: string;
  effectiveFrom: string;
  effectiveUntil: string | null;
  reason: string;
  createdBy: string;
  createdAt: string;
  isActive: boolean;
};

export type ApprovalHistoryRecord = {
  id: string;
  submissionId: string;
  reportName: string;
  stepName: string;
  approverName: string;
  approverRole: string;
  approvalStatus: 'Approved' | 'Rejected' | 'Pending';
  comments: string;
  approvedAt: string | null;
  createdAt: string;
};

export type AuditEventRecord = {
  timestamp: string;
  entity: string;
  action: string;
  actor: string;
  reason: string;
  comments: string;
};

export type AdminConfigData = {
  users: UserSummary[];
  dropdowns: Record<string, AdminDropdownValue[]>;
  holidayCalendars: HolidayCalendarRecord[];
  roleScopes: RoleScopeRecord[];
  roleAssignments: RoleAssignmentRecord[];
  accessRequests: AccessRequestRecord[];
  userAgreements: UserAgreementRecord[];
  directoryUsers: DirectoryUserRecord[];
  directoryGroups: DirectoryGroupRecord[];
  approvalPolicies: ApprovalPolicyRecord[];
  notificationRules: NotificationRuleRecord[];
  notificationEvents: NotificationEventRecord[];
  exportJobs: AdminExportJobRecord[];
  slaProfiles: SlaProfileRecord[];
  availableRoles: string[];
  availableNotificationTriggers: string[];
  availableNotificationChannels: string[];
};
