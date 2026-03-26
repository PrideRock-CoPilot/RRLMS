/**
 * Breadcrumbs: src > app > features > submission-detail > submission detail defaults
 * Purpose: Keep submission-detail form default factories separate from the shared type declarations.
 * Public contract: Exports default form state builders used by the submission detail page and mutation handlers.
 */

import type {
  ApprovalFormData,
  ArtifactFormData,
  SubmissionActionFormState,
  SubmissionAttestationDecisionFormState,
  SubmissionAttestationFormState,
  SubmissionCorrectiveActionFormState,
  SubmissionEvidenceFormState,
  SubmissionExternalEventFormState,
  TaskFormData,
} from "./submissionDetailModels";

// Section: default form state factories

export function createDefaultTaskFormData() {
  return {
    task_name: "",
    assignee: "",
    due_date: new Date().toISOString().split("T")[0],
    description: "",
  } satisfies TaskFormData;
}

export function createTaskFormForSubmission(assignedAnalyst: string, dueToPlan: string) {
  return { task_name: "", assignee: assignedAnalyst, due_date: dueToPlan, description: "" } satisfies TaskFormData;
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
  return { action: "APPROVE", comments: "", target_rows: "", override_reason: "" } satisfies ApprovalFormData;
}

export function createDefaultSubmissionActionForm() {
  return { action: "EXTENSION_REQUESTED", effective_date: "", reason: "", comments: "" } satisfies SubmissionActionFormState;
}

export function createDefaultSubmissionAttestationForm() {
  return {
    attestation_type: "",
    requested_role: "MANAGER",
    requested_from: "",
    due_at: "",
    comments: "",
  } satisfies SubmissionAttestationFormState;
}

export function createDefaultSubmissionAttestationDecisionForm() {
  return {
    attestation_id: "",
    status: "ATTESTED",
    comments: "",
    bypass_reason: "",
  } satisfies SubmissionAttestationDecisionFormState;
}

export function createDefaultSubmissionExternalEventForm() {
  return {
    stage: "SUBMITTED",
    event_date: new Date().toISOString().split("T")[0],
    summary: "",
  } satisfies SubmissionExternalEventFormState;
}

export function createDefaultSubmissionEvidenceForm() {
  return {
    external_event_id: "",
    evidence_type: "",
    storage_provider: "",
    reference_url: "",
    checksum_hash: "",
    retention_until: "",
    description: "",
  } satisfies SubmissionEvidenceFormState;
}

export function createDefaultSubmissionCorrectiveActionForm() {
  return {
    external_event_id: "",
    issue_source: "",
    issue_identified_at: new Date().toISOString().split("T")[0],
    resubmission_reason: "",
    resubmission_due_date: "",
    corrective_action_summary: "",
    resolution_summary: "",
  } satisfies SubmissionCorrectiveActionFormState;
}
