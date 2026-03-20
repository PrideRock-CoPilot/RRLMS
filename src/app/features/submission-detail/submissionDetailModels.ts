/**
 * Breadcrumbs: src > app > features > submission-detail > submission detail models
 * Purpose: Define shared submission-detail page state, tabs, and form defaults.
 * Public contract: Exports shared submission-detail types and constants for the page hook and feature components.
 */
export type ArtifactType =
  | "REPORT_PACKAGE"
  | "SUPPORTING_DOC"
  | "APPROVAL_EVIDENCE"
  | "CORRESPONDENCE";

export type SubmissionActionType =
  | "EXTENSION_REQUESTED"
  | "EXTENSION_APPROVED"
  | "SUBMITTED_TO_STATE"
  | "RETURNED_BY_STATE"
  | "ACCEPTED_BY_STATE"
  | "RESUBMISSION_CREATED"
  | "SANCTION_RECORDED"
  | "CLOSE";

export type SubmissionDetailTab =
  | "overview"
  | "workflow"
  | "work-items"
  | "filing"
  | "activity";

export type SubmissionActionOption = {
  value: SubmissionActionType;
  label: string;
  description: string;
  requiresEffectiveDate?: boolean;
  effectiveDateLabel?: string;
};

export type TaskFormData = {
  task_name: string;
  assignee: string;
  due_date: string;
  description: string;
};

export type ArtifactFormData = {
  artifact_name: string;
  artifact_url: string;
  artifact_type: ArtifactType;
  version: string;
  file_size: string;
};

export type ApprovalFormData = {
  action:
    | "APPROVE"
    | "DENY"
    | "REQUEST_CLARIFICATION"
    | "NOTE_ISSUE"
    | "RETURN_FOR_REWORK"
    | "REASSIGN"
    | "DELEGATE"
    | "ESCALATE";
  comments: string;
  target_rows: string;
};

export type SubmissionActionFormState = {
  action: SubmissionActionType;
  effective_date: string;
  reason: string;
  comments: string;
};

export const SUBMISSION_ACTION_OPTIONS: SubmissionActionOption[] = [
  {
    value: "EXTENSION_REQUESTED",
    label: "Request Extension",
    description: "Record an extension request and optionally move the due date.",
    requiresEffectiveDate: true,
    effectiveDateLabel: "New Due Date",
  },
  {
    value: "EXTENSION_APPROVED",
    label: "Approve Extension",
    description: "Approve an extension and apply the new due date.",
    requiresEffectiveDate: true,
    effectiveDateLabel: "New Due Date",
  },
  {
    value: "SUBMITTED_TO_STATE",
    label: "Submit to State",
    description: "Record the external filing date once the internally approved package is submitted.",
    requiresEffectiveDate: true,
    effectiveDateLabel: "Submission Date",
  },
  {
    value: "RETURNED_BY_STATE",
    label: "Returned by State",
    description: "Reopen the same submission when the regulator returns it for correction or rework.",
    requiresEffectiveDate: true,
    effectiveDateLabel: "Return Date",
  },
  {
    value: "ACCEPTED_BY_STATE",
    label: "Accepted by State",
    description: "Mark the submission as fully accepted and complete after external review.",
    requiresEffectiveDate: true,
    effectiveDateLabel: "Acceptance Date",
  },
  {
    value: "RESUBMISSION_CREATED",
    label: "Create Resubmission",
    description: "Create a new resubmission record from the current submission.",
  },
  {
    value: "SANCTION_RECORDED",
    label: "Record Sanction",
    description: "Capture a sanction or remediation event on the submission.",
  },
  {
    value: "CLOSE",
    label: "Close Submission",
    description: "Close the submission and stop further workflow progression.",
  },
];

export const APPROVAL_ACTION_OPTIONS = [
  {
    value: "APPROVE",
    label: "Approve",
    description: "Record the assignment as approved and continue runtime resolution.",
  },
  {
    value: "DENY",
    label: "Deny",
    description: "Stop the approval group with a denial decision.",
  },
  {
    value: "REQUEST_CLARIFICATION",
    label: "Request Clarification",
    description: "Pause the approval group and request clarification back to the team.",
  },
  {
    value: "NOTE_ISSUE",
    label: "Note Issue",
    description: "Capture an issue without resolving the assignment.",
  },
  {
    value: "RETURN_FOR_REWORK",
    label: "Return For Rework",
    description: "Stop the approval group and return the submission for rework.",
  },
  {
    value: "REASSIGN",
    label: "Reassign",
    description: "Move the current assignment to a different reviewer set.",
  },
  {
    value: "DELEGATE",
    label: "Delegate",
    description: "Delegate the assignment to configured or explicit delegates.",
  },
  {
    value: "ESCALATE",
    label: "Escalate",
    description: "Escalate the assignment to the escalation target set.",
  },
] as const;

export function createDefaultTaskFormData() {
  return {
    task_name: "",
    assignee: "",
    due_date: new Date().toISOString().split("T")[0],
    description: "",
  } satisfies TaskFormData;
}

export function createTaskFormForSubmission(
  assignedAnalyst: string,
  dueToPlan: string,
) {
  return {
    task_name: "",
    assignee: assignedAnalyst,
    due_date: dueToPlan,
    description: "",
  } satisfies TaskFormData;
}

export function createDefaultArtifactFormData() {
  return {
    artifact_name: "",
    artifact_url: "",
    artifact_type: "REPORT_PACKAGE",
    version: "v1.0",
    file_size: "1.2 MB",
  } satisfies ArtifactFormData;
}

export function createDefaultApprovalFormData() {
  return {
    action: "APPROVE",
    comments: "",
    target_rows: "",
  } satisfies ApprovalFormData;
}

export function createDefaultSubmissionActionForm() {
  return {
    action: "EXTENSION_REQUESTED",
    effective_date: "",
    reason: "",
    comments: "",
  } satisfies SubmissionActionFormState;
}
