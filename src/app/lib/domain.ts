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
