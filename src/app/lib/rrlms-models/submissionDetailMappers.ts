/**
 * Breadcrumbs: src > app > lib > rrlms-models > submission detail mappers
 * Purpose: Map submission detail payloads into typed workflow, task, artifact, and approval runtime records.
 * Public contract: Exports the submission-detail mapper used by the submission model facade.
 */

import type {
  SubmissionApprovalAction,
  SubmissionApprovalAssignment,
  SubmissionApprovalGroup,
  SubmissionDetailData,
  SubmissionAttestationRecord,
  SubmissionCorrectiveActionRecord,
  SubmissionEvidenceRecord,
  SubmissionExternalEventRecord,
} from './submissionTypes';
import {
  mapSubmissionActionRecord,
  mapSubmissionActivity,
  mapSubmissionArtifact,
  mapSubmissionComment,
  mapSubmissionTask,
} from './submissionDetailRecordMappers';
import {
  asBoolean,
  asNullableString,
  asNumber,
  asRecord,
  asRecordArray,
  asSlaStatus,
  asString,
} from './valueCoercion';
import { mapSubmissionListItem } from './submissionQueueMappers';

// Section: submission detail sub-mappers

function mapSubmissionApprovalGroup(value: unknown): SubmissionApprovalGroup {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    workflow_step_order: asNumber(record.workflow_step_order),
    workflow_step_name: asString(record.workflow_step_name),
    group_key: asString(record.group_key),
    group_label: asString(record.group_label),
    approval_policy_id: asString(record.approval_policy_id),
    approval_mode: asString(record.approval_mode),
    any_activation_strategy: asString(record.any_activation_strategy),
    minimum_approvals: asNumber(record.minimum_approvals, 1),
    status: asString(record.status),
    due_at: asNullableString(record.due_at),
    activated_at: asNullableString(record.activated_at),
    resolved_at: asNullableString(record.resolved_at),
    resolved_action: asNullableString(record.resolved_action),
    escalation_targets_json: asRecordArray(record.escalation_targets_json).map(
      (item) => (asRecord(item) ?? {}) as Record<string, unknown>,
    ),
    metadata_json: (asRecord(record.metadata_json) ?? {}) as Record<string, unknown>,
  };
}

function mapSubmissionApprovalAssignment(
  value: unknown,
): SubmissionApprovalAssignment {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    group_id: asString(record.group_id),
    submission_id: asString(record.submission_id),
    workflow_step_order: asNumber(record.workflow_step_order),
    workflow_step_name: asString(record.workflow_step_name),
    assignment_order: asNumber(record.assignment_order, 1),
    assignee_name: asString(record.assignee_name),
    assignee_email: asNullableString(record.assignee_email),
    assignee_role: asString(record.assignee_role),
    assignee_type: asString(record.assignee_type),
    assignment_target_json: (asRecord(record.assignment_target_json) ?? {}) as Record<string, unknown>,
    is_primary: asBoolean(record.is_primary),
    status: asString(record.status),
    due_at: asNullableString(record.due_at),
    activated_at: asNullableString(record.activated_at),
    resolved_at: asNullableString(record.resolved_at),
    resolved_action: asNullableString(record.resolved_action),
    resolved_comments: asString(record.resolved_comments),
    reminder_count: asNumber(record.reminder_count),
    last_reminded_at: asNullableString(record.last_reminded_at),
    escalated_at: asNullableString(record.escalated_at),
    escalated_to_json: asRecordArray(record.escalated_to_json).map(
      (item) => (asRecord(item) ?? {}) as Record<string, unknown>,
    ),
    delegated_from_assignment_id: asNullableString(record.delegated_from_assignment_id),
    delegate_targets_json: asRecordArray(record.delegate_targets_json).map(
      (item) => (asRecord(item) ?? {}) as Record<string, unknown>,
    ),
    review_template_id: asNullableString(record.review_template_id),
    review_link_token_id: asNullableString(record.review_link_token_id),
    metadata_json: (asRecord(record.metadata_json) ?? {}) as Record<string, unknown>,
    action_mode:
      asString(record.action_mode) === "DIRECT" ||
      asString(record.action_mode) === "OVERRIDE"
        ? (asString(record.action_mode) as "DIRECT" | "OVERRIDE")
        : "NONE",
    can_take_action: asBoolean(record.can_take_action),
    can_override: asBoolean(record.can_override),
    requires_override_reason: asBoolean(record.requires_override_reason),
    can_send_reminder: asBoolean(record.can_send_reminder),
  };
}

function mapSubmissionApprovalAction(value: unknown): SubmissionApprovalAction {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    group_id: asString(record.group_id),
    assignment_id: asString(record.assignment_id),
    action_type: asString(record.action_type),
    actor_id: asString(record.actor_id),
    actor_name: asString(record.actor_name),
    actor_email: asString(record.actor_email),
    actor_role: asString(record.actor_role),
    comments: asString(record.comments),
    metadata_json: (asRecord(record.metadata_json) ?? {}) as Record<string, unknown>,
    created_at: asString(record.created_at),
  };
}

function mapSubmissionAttestation(value: unknown): SubmissionAttestationRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    attestation_type: asString(record.attestation_type),
    requested_role: asString(record.requested_role),
    requested_from: asString(record.requested_from),
    due_at: asNullableString(record.due_at),
    status: asString(record.status),
    comments: asString(record.comments),
    responded_at: asNullableString(record.responded_at),
    bypass_reason: asString(record.bypass_reason),
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
    updated_at: asString(record.updated_at),
    updated_by: asString(record.updated_by),
  };
}

function mapSubmissionExternalEvent(
  value: unknown,
): SubmissionExternalEventRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    stage: asString(record.stage),
    event_date: asString(record.event_date),
    summary: asString(record.summary),
    metadata_json: (asRecord(record.metadata_json) ?? {}) as Record<string, unknown>,
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
  };
}

function mapSubmissionEvidence(value: unknown): SubmissionEvidenceRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    external_event_id: asNullableString(record.external_event_id),
    evidence_type: asString(record.evidence_type),
    storage_provider: asString(record.storage_provider),
    reference_url: asString(record.reference_url),
    checksum_hash: asString(record.checksum_hash),
    captured_at: asString(record.captured_at),
    captured_by: asString(record.captured_by),
    retention_until: asNullableString(record.retention_until),
    description: asString(record.description),
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
    updated_at: asString(record.updated_at),
    updated_by: asString(record.updated_by),
  };
}

function mapSubmissionCorrectiveAction(
  value: unknown,
): SubmissionCorrectiveActionRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    external_event_id: asNullableString(record.external_event_id),
    issue_source: asString(record.issue_source),
    issue_identified_at: asString(record.issue_identified_at),
    resubmission_reason: asString(record.resubmission_reason),
    resubmission_due_date: asNullableString(record.resubmission_due_date),
    corrective_action_summary: asString(record.corrective_action_summary),
    resolution_summary: asString(record.resolution_summary),
    closed_at: asNullableString(record.closed_at),
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
    updated_at: asString(record.updated_at),
    updated_by: asString(record.updated_by),
  };
}

// Section: submission detail mapper

export function mapSubmissionDetailData(value: unknown): SubmissionDetailData {
  const record = asRecord(value) ?? {};
  return {
    submission: mapSubmissionListItem(record.submission),
    tasks: asRecordArray(record.tasks).map(mapSubmissionTask),
    artifacts: asRecordArray(record.artifacts).map(mapSubmissionArtifact),
    approval_groups: asRecordArray(record.approval_groups).map(mapSubmissionApprovalGroup),
    approval_assignments: asRecordArray(record.approval_assignments).map(
      mapSubmissionApprovalAssignment,
    ),
    approval_actions: asRecordArray(record.approval_actions).map(mapSubmissionApprovalAction),
    comments: asRecordArray(record.comments).map(mapSubmissionComment),
    activity_log: asRecordArray(record.activity_log).map(mapSubmissionActivity),
    actions: asRecordArray(record.actions).map(mapSubmissionActionRecord),
    attestations: asRecordArray(record.attestations).map(mapSubmissionAttestation),
    external_events: asRecordArray(record.external_events).map(mapSubmissionExternalEvent),
    evidence: asRecordArray(record.evidence).map(mapSubmissionEvidence),
    corrective_actions: asRecordArray(record.corrective_actions).map(
      mapSubmissionCorrectiveAction,
    ),
  };
}
