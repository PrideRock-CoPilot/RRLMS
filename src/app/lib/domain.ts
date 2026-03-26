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
  "REQUEST_DUE_SOON",
  "REQUEST_OVERDUE",
  "ATTESTATION_OVERDUE",
  "CORRECTIVE_ACTION_OVERDUE",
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
export const APPROVAL_TIMING_UNITS = [
  "BUSINESS_HOURS",
  "BUSINESS_DAYS",
  "CALENDAR_DAYS",
] as const;

export const ROLE_PRIORITY: Record<string, number> = {
  REQUESTER: 0,
  ANALYST: 10,
  MANAGER: 20,
  BUSINESS_OWNER: 30,
  COMPLIANCE: 40,
  ADMIN: 50,
};

export const AUDIT_ENTITY_TYPES = [
  "submission_instance",
  "task_instance",
  "artifact_link",
  "export_job",
  "report_definition",
  "operations",
] as const;

export const ARTIFACT_TYPES = [
  "REPORT_PACKAGE",
  "SUPPORTING_DOC",
  "APPROVAL_EVIDENCE",
  "CORRESPONDENCE",
] as const;

export const ASSIGNMENT_TYPES = ["USER", "GROUP"] as const;

export const APPROVAL_MODE_LABELS: Record<string, string> = {
  SEQUENTIAL: "Sequential",
  ALL: "All Must Approve",
  ANY: "Any Qualified Assignee",
};

export const ANY_ACTIVATION_STRATEGY_LABELS: Record<string, string> = {
  ALL_AT_ONCE: "Activate All At Once",
  PRIMARY_SUBSET_FIRST: "Activate Primary Subset First",
};
