/**
 * Breadcrumbs: src > app > features > submission-detail > submission detail models
 * Purpose: Define shared submission-detail page state, tabs, and form defaults.
 * Public contract: Exports shared submission-detail types and constants for the page hook and feature components.
 */
// Section: submission detail value types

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
  override_reason: string;
};

export type SubmissionActionFormState = {
  action: SubmissionActionType;
  effective_date: string;
  reason: string;
  comments: string;
};

export type SubmissionAttestationFormState = {
  attestation_type: string;
  requested_role: string;
  requested_from: string;
  due_at: string;
  comments: string;
};

export type SubmissionAttestationDecisionFormState = {
  attestation_id: string;
  status: "ATTESTED" | "REJECTED" | "BYPASSED_DUE_TO_DEADLINE";
  comments: string;
  bypass_reason: string;
};

export type SubmissionExternalEventFormState = {
  stage: string;
  event_date: string;
  summary: string;
};

export type SubmissionEvidenceFormState = {
  external_event_id: string;
  evidence_type: string;
  storage_provider: string;
  reference_url: string;
  checksum_hash: string;
  retention_until: string;
  description: string;
};

export type SubmissionCorrectiveActionFormState = {
  external_event_id: string;
  issue_source: string;
  issue_identified_at: string;
  resubmission_reason: string;
  resubmission_due_date: string;
  corrective_action_summary: string;
  resolution_summary: string;
};
