/**
 * Breadcrumbs: src > app > features > report catalog > page utils
 * Purpose: Hold small page-level helpers for filtering, sorting, and default submission form state.
 * Public contract: Exports Report Catalog page utilities used by the route entry and sibling view modules.
 */

import {
  type CatalogReport,
  type SubmissionListItem,
  type WorkflowStepRecord,
} from "../../lib/rrlmsModels";
import { formatSlaStatus, getSubmissionOverallSlaStatus } from "../../lib/submissionSla";


// Section: page utilities

export type SubmissionFormState = {
  period_start: string;
  period_end: string;
  report_format: string;
  submission_date: string;
  comments: string;
  artifact_url: string;
};

export type SubmissionLaunchStage = {
  id: string;
  label: string;
  detail: string;
};

export type SubmissionWorkflowPreviewItem = {
  id: string;
  label: string;
  detail: string;
  stepType: WorkflowStepRecord["step_type"];
  sendsEmail: boolean;
};

export function todayIso() {
  return new Date().toISOString().split("T")[0];
}

export function createSubmissionFormState(
  report?: CatalogReport | null,
): SubmissionFormState {
  return {
    period_start: todayIso(),
    period_end: todayIso(),
    report_format: report?.report_formats[0] || "",
    submission_date: todayIso(),
    comments: "",
    artifact_url: "",
  };
}

export function filterCatalogReports(
  reports: CatalogReport[],
  searchTerm: string,
  showInactive: boolean,
) {
  const normalizedSearch = searchTerm.toLowerCase();

  return reports.filter((report) => {
    const matchesSearch =
      report.report_name.toLowerCase().includes(normalizedSearch) ||
      report.id.toLowerCase().includes(normalizedSearch) ||
      report.payor.toLowerCase().includes(normalizedSearch) ||
      report.state.toLowerCase().includes(normalizedSearch) ||
      report.regulatory_body.toLowerCase().includes(normalizedSearch);

    return matchesSearch && (showInactive || report.is_active === 1);
  });
}

export function sortReportSubmissions(reportHistory: SubmissionListItem[]) {
  return [...reportHistory].sort((left, right) =>
    right.due_to_state.localeCompare(left.due_to_state),
  );
}

export function formatSubmissionStatus(submission: SubmissionListItem) {
  return formatSlaStatus(getSubmissionOverallSlaStatus(submission));
}

export function buildSubmissionLaunchStages(
  report: CatalogReport | null | undefined,
): SubmissionLaunchStage[] {
  const workflowSteps = report?.workflow_steps ?? [];
  const approvalSteps = workflowSteps.filter((step) => step.step_type === "APPROVAL");
  const emailSteps = approvalSteps.filter((step) => step.send_email);
  const taskSteps = workflowSteps.filter((step) => step.step_type !== "APPROVAL");

  const stages: SubmissionLaunchStage[] = [
    {
      id: "submission-record",
      label: "Create the submission record",
      detail: "RRLMS writes the filing shell, reporting period, SLA dates, and analyst ownership into Databricks.",
    },
  ];

  if (taskSteps.length > 0) {
    stages.push({
      id: "task-bootstrap",
      label: `Create ${taskSteps.length} workflow work item${taskSteps.length === 1 ? "" : "s"}`,
      detail: "Configured tasks and auto-actions are opened in the submission timeline.",
    });
  } else {
    stages.push({
      id: "task-bootstrap",
      label: "Create default analyst work items",
      detail: "RRLMS opens the default analyst preparation, report generation, and package review tasks.",
    });
  }

  if (approvalSteps.length > 0) {
    stages.push({
      id: "approval-bootstrap",
      label: `Start ${approvalSteps.length} approval step${approvalSteps.length === 1 ? "" : "s"}`,
      detail: "Approval groups, assignments, and review-link state are provisioned for the configured workflow path.",
    });
  }

  stages.push({
    id: "notification-bootstrap",
    label: "Queue follow-up notifications",
    detail:
      emailSteps.length > 0
        ? `${emailSteps.length} approval step${emailSteps.length === 1 ? "" : "s"} will queue review email delivery, and unattended reminder automation can follow after kickoff.`
        : "Submission-created notifications are queued now, and unattended reminder automation can follow after kickoff.",
  });

  return stages;
}

export function buildSubmissionWorkflowPreview(
  report: CatalogReport | null | undefined,
): SubmissionWorkflowPreviewItem[] {
  const workflowSteps = report?.workflow_steps ?? [];
  if (workflowSteps.length === 0) {
    return [
      {
        id: "default-prep",
        label: "Data Extraction and Validation",
        detail: "Default analyst prep work opens immediately because this report does not define explicit workflow steps.",
        stepType: "TASK",
        sendsEmail: false,
      },
      {
        id: "default-generation",
        label: "Report Generation",
        detail: "The report package task is opened after the intake record is created.",
        stepType: "TASK",
        sendsEmail: false,
      },
      {
        id: "default-review",
        label: "Final Submission Package Review",
        detail: "The final analyst package review is queued before approvals and external filing.",
        stepType: "TASK",
        sendsEmail: false,
      },
    ];
  }

  return workflowSteps
    .slice()
    .sort((left, right) => left.step_order - right.step_order)
    .map((step) => ({
      id: `${step.step_type.toLowerCase()}-${step.step_order}`,
      label: step.step_name,
      detail: describeWorkflowStep(step),
      stepType: step.step_type,
      sendsEmail: step.send_email,
    }));
}

function describeWorkflowStep(step: WorkflowStepRecord) {
  const dependencyText = step.depends_on_step
    ? ` Starts after step ${step.depends_on_step}.`
    : " Starts as soon as the submission kickoff reaches this step.";

  if (step.step_type === "APPROVAL") {
    const targetSummary =
      step.assignee_name || step.assignee_role
        ? `${step.assignee_name || step.assignee_role} reviews this stage.`
        : "The configured approval targets review this stage.";
    const emailSummary = step.send_email
      ? " Review email delivery is enabled."
      : " Review email delivery is disabled for this step.";
    return `${targetSummary}${emailSummary}${dependencyText}`;
  }

  if (step.step_type === "AUTO_ACTION") {
    const autoSummary = step.auto_complete
      ? "This automated step completes immediately once it opens."
      : "This automated step runs without manual ownership once it opens.";
    return `${autoSummary}${dependencyText}`;
  }

  const taskOwner = step.assignee_name || step.assignee_role || "The configured assignee";
  return `${taskOwner} owns this task.${dependencyText}`;
}
