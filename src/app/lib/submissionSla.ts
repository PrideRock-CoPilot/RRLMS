/**
 * Breadcrumbs: src > app > lib > submissionSla
 * Purpose: Provide the submissionSla shared module used across the application.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import type { SlaStatus } from "./rrlmsModels";

type SubmissionSlaSummary = {
  submission_sla_status: SlaStatus;
  approval_sla_status: SlaStatus;
  task_sla_status: SlaStatus;
};

export function formatSlaStatus(status: SlaStatus) {
  return status.replaceAll("_", " ");
}

export function getSlaBadgeClass(status: SlaStatus) {
  switch (status) {
    case "OVERDUE":
      return "bg-red-100 text-red-800";
    case "AT_RISK":
      return "bg-amber-100 text-amber-800";
    case "COMPLETED":
      return "bg-green-100 text-green-800";
    case "REJECTED":
      return "bg-slate-200 text-slate-700";
    default:
      return "bg-blue-100 text-blue-800";
  }
}

export function getSubmissionOverallSlaStatus(
  submission: SubmissionSlaSummary,
): SlaStatus {
  if (submission.submission_sla_status === "REJECTED" || submission.approval_sla_status === "REJECTED") {
    return "REJECTED";
  }
  if (submission.submission_sla_status === "COMPLETED") {
    return "COMPLETED";
  }
  if (
    submission.submission_sla_status === "OVERDUE" ||
    submission.approval_sla_status === "OVERDUE" ||
    submission.task_sla_status === "OVERDUE"
  ) {
    return "OVERDUE";
  }
  if (
    submission.submission_sla_status === "AT_RISK" ||
    submission.approval_sla_status === "AT_RISK" ||
    submission.task_sla_status === "AT_RISK"
  ) {
    return "AT_RISK";
  }
  return "NORMAL";
}

export function isSubmissionOverdue(submission: SubmissionSlaSummary) {
  return getSubmissionOverallSlaStatus(submission) === "OVERDUE";
}

export function isSubmissionAtRisk(submission: SubmissionSlaSummary) {
  return getSubmissionOverallSlaStatus(submission) === "AT_RISK";
}
