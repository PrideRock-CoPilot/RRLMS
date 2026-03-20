/**
 * Breadcrumbs: src > app > features > submission-detail > submission detail derived
 * Purpose: Centralize derived submission-detail counts, badges, and assignee options.
 * Public contract: Exports pure helpers for submission-detail derived state.
 */
import type { SubmissionDetailData } from "../../lib/rrlmsModels";
import { getSubmissionOverallSlaStatus } from "../../lib/submissionSla";
import { getSlaBadge } from "./submissionDetailUi";

// Section: submission-detail derived view state

export type SubmissionDetailDerived = {
  overallSlaBadge: ReturnType<typeof getSlaBadge>;
  submissionSlaBadge: ReturnType<typeof getSlaBadge>;
  approvalSlaBadge: ReturnType<typeof getSlaBadge>;
  taskSlaBadge: ReturnType<typeof getSlaBadge>;
  hasOverdueTimeline: boolean;
  hasAtRiskTimeline: boolean;
  pendingApprovalCount: number;
  activeArtifactCount: number;
  escalatedAssignmentCount: number;
  clarificationRequestedCount: number;
  reworkRequestedCount: number;
  currentApprovalAssignment:
    | SubmissionDetailData["approval_assignments"][number]
    | null;
  latestSubmissionAction: SubmissionDetailData["actions"][number] | null;
};

export function getSubmissionTaskAssignees(
  detail: SubmissionDetailData,
): string[] {
  return Array.from(
    new Set([
      detail.submission.assigned_analyst,
      ...detail.tasks.map((task) => task.assignee),
      ...detail.approval_assignments.map((assignment) => assignment.assignee_name),
    ]),
  ).filter(Boolean);
}

export function getSubmissionDetailDerived(
  detail: SubmissionDetailData,
): SubmissionDetailDerived {
  const overallSlaStatus = getSubmissionOverallSlaStatus(detail.submission);
  const unresolvedAssignments = detail.approval_assignments.filter((assignment) =>
    ["ACTIVE", "ESCALATED", "PENDING"].includes(assignment.status),
  );
  const currentApprovalAssignment =
    detail.approval_assignments.find((assignment) =>
      ["ACTIVE", "ESCALATED"].includes(assignment.status),
    ) ?? null;

  return {
    overallSlaBadge: getSlaBadge(overallSlaStatus),
    submissionSlaBadge: getSlaBadge(detail.submission.submission_sla_status),
    approvalSlaBadge: getSlaBadge(detail.submission.approval_sla_status),
    taskSlaBadge: getSlaBadge(detail.submission.task_sla_status),
    hasOverdueTimeline: overallSlaStatus === "OVERDUE",
    hasAtRiskTimeline: overallSlaStatus === "AT_RISK",
    pendingApprovalCount: unresolvedAssignments.length,
    activeArtifactCount: detail.artifacts.filter(
      (artifact) => artifact.status !== "Archived",
    ).length,
    escalatedAssignmentCount: detail.approval_assignments.filter(
      (assignment) => assignment.status === "ESCALATED",
    ).length,
    clarificationRequestedCount: detail.approval_groups.filter(
      (group) => group.status === "CLARIFICATION_REQUESTED",
    ).length,
    reworkRequestedCount: detail.approval_groups.filter(
      (group) => group.status === "REWORK_REQUESTED",
    ).length,
    currentApprovalAssignment,
    latestSubmissionAction: detail.actions[0] ?? null,
  };
}
