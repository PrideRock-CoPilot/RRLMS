/**
 * Breadcrumbs: src > app > lib > rrlms-models > submission governance types
 * Purpose: Keep filing-governance record types separate from the base submission queue and work-item contracts.
 * Public contract: Exports submission governance frontend types used by filing tabs, mappers, and API clients.
 */

// Section: filing governance record types

export type SubmissionActionRecord = {
  id: string;
  submission_id: string;
  action_type: string;
  reason: string;
  effective_date: string | null;
  comments: string;
  metadata_json: Record<string, unknown>;
  created_at: string;
  created_by: string;
};

export type SubmissionAttestationRecord = {
  id: string;
  submission_id: string;
  attestation_type: string;
  requested_role: string;
  requested_from: string;
  due_at: string | null;
  status: string;
  comments: string;
  responded_at: string | null;
  bypass_reason: string;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
};

export type SubmissionExternalEventRecord = {
  id: string;
  submission_id: string;
  stage: string;
  event_date: string;
  summary: string;
  metadata_json: Record<string, unknown>;
  created_at: string;
  created_by: string;
};

export type SubmissionEvidenceRecord = {
  id: string;
  submission_id: string;
  external_event_id: string | null;
  evidence_type: string;
  storage_provider: string;
  reference_url: string;
  checksum_hash: string;
  captured_at: string;
  captured_by: string;
  retention_until: string | null;
  description: string;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
};

export type SubmissionCorrectiveActionRecord = {
  id: string;
  submission_id: string;
  external_event_id: string | null;
  issue_source: string;
  issue_identified_at: string;
  resubmission_reason: string;
  resubmission_due_date: string | null;
  corrective_action_summary: string;
  resolution_summary: string;
  closed_at: string | null;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
};
