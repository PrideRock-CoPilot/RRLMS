/**
 * Breadcrumbs: src > app > lib > domain
 * Purpose: Provide the domain shared module used across the application.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
export const ROLE_OPTIONS = [
  "REQUESTER",
  "ANALYST",
  "MANAGER",
  "BUSINESS_OWNER",
  "COMPLIANCE",
  "ADMIN",
] as const;

export const NOTIFICATION_TRIGGERS = [
  "TASK_OVERDUE",
  "SUBMISSION_OVERDUE",
  "APPROVAL_OVERDUE",
  "APPROVAL_NEEDED",
  "APPROVAL_RECORDED",
  "APPROVAL_REMINDER",
  "APPROVAL_ESCALATED",
  "SUBMISSION_CREATED",
  "EXPORT_READY",
] as const;

export const SLA_STATUSES = [
  "NORMAL",
  "AT_RISK",
  "OVERDUE",
  "COMPLETED",
  "REJECTED",
] as const;

export const NOTIFICATION_CHANNELS = ["EMAIL", "SLACK", "TEAMS"] as const;

export const TASK_STATUSES = [
  "TODO",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
] as const;

export const REPORT_FREQUENCIES = [
  "Monthly",
  "Quarterly",
  "Annually",
  "Ad-Hoc",
] as const;

export const APPROVAL_MODES = ["SEQUENTIAL", "ALL", "ANY"] as const;
export const ANY_ACTIVATION_STRATEGIES = [
  "ALL_AT_ONCE",
  "PRIMARY_SUBSET_FIRST",
] as const;
