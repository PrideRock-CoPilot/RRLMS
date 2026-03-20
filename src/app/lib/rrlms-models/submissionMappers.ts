/**
 * Breadcrumbs: src > app > lib > rrlms-models > submissionMappers
 * Purpose: Map submission queue and detail payloads into typed workflow records.
 * Public contract: Exports mapper functions for submission list, detail, and approval inbox data.
 */

import type {
  PendingApprovalItem,
  SubmissionApprovalAction,
  SubmissionApprovalAssignment,
  SubmissionApprovalGroup,
  SubmissionActionRecord,
  SubmissionActivity,
  SubmissionApprovalStep,
  SubmissionArtifact,
  SubmissionComment,
  SubmissionDetailData,
  SubmissionListItem,
  SubmissionTask,
} from './submissionTypes';
import {
  asBoolean,
  asNullableString,
  asNumber,
  asRecord,
  asRecordArray,
  asSlaStatus,
  asString,
} from './valueCoercion';

export function mapSubmissionListItem(value: unknown): SubmissionListItem {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    report_id: asString(record.report_id),
    report_name: asString(record.report_name),
    payor: asString(record.payor),
    state: asString(record.state),
    lob: asString(record.lob),
    regulatory_body: asString(record.regulatory_body),
    frequency: asString(record.frequency),
    period_start: asString(record.period_start),
    period_end: asString(record.period_end),
    workflow_state: asString(record.workflow_state),
    internal_data_ready: asString(record.internal_data_ready),
    idd: asString(record.idd),
    due_to_plan: asString(record.due_to_plan),
    due_to_state: asString(record.due_to_state),
    submitted_date: asNullableString(record.submitted_date),
    assigned_analyst: asString(record.assigned_analyst),
    risk_level: asString(record.risk_level),
    days_until_due: asNumber(record.days_until_due),
    report_format: asString(record.report_format),
    layout_version: asString(record.layout_version),
    status: asString(record.status),
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
    updated_at: asString(record.updated_at),
    is_active: asNumber(record.is_active, 1),
    current_owner_name: asString(record.current_owner_name),
    current_owner_role: asString(record.current_owner_role),
    current_step_name: asString(record.current_step_name),
    submission_sla_status: asSlaStatus(record.submission_sla_status, 'NORMAL'),
    approval_sla_status: asSlaStatus(record.approval_sla_status, 'NORMAL'),
    task_sla_status: asSlaStatus(record.task_sla_status, 'NORMAL'),
    next_due_at: asNullableString(record.next_due_at),
    alert_count: asNumber(record.alert_count),
    open_task_count: asNumber(record.open_task_count),
    pending_approval_count: asNumber(record.pending_approval_count),
    lifecycle_flagged: asBoolean(record.lifecycle_flagged),
    lifecycle_flag_reason: asString(record.lifecycle_flag_reason),
  };
}

function mapSubmissionTask(value: unknown): SubmissionTask {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    task_name: asString(record.task_name),
    status: asString(record.status, 'TODO') as SubmissionTask['status'],
    assignee: asString(record.assignee),
    due_date: asString(record.due_date),
    created_at: asString(record.created_at),
    completed_at: asNullableString(record.completed_at),
    description: asString(record.description),
    sla_status: asSlaStatus(record.sla_status, 'NORMAL'),
  };
}

function mapSubmissionArtifact(value: unknown): SubmissionArtifact {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    artifact_name: asString(record.artifact_name),
    artifact_url: asString(record.artifact_url),
    artifact_type: asString(record.artifact_type),
    version: asString(record.version),
    uploaded_by: asString(record.uploaded_by),
    uploaded_at: asString(record.uploaded_at),
    file_size: asString(record.file_size),
    status: asString(record.status),
  };
}

function mapSubmissionApprovalStep(value: unknown): SubmissionApprovalStep {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    step_order: asNumber(record.step_order, 1),
    step_name: asString(record.step_name, 'Approval'),
    approver_name: asString(record.approver_name),
    approver_role: asString(record.approver_role),
    status: asString(record.status, 'Pending') as SubmissionApprovalStep['status'],
    approved_at: asNullableString(record.approved_at),
    comments: asString(record.comments),
    due_date: asNullableString(record.due_date),
    sla_status: asSlaStatus(record.sla_status, 'NORMAL'),
    is_current_step: asBoolean(record.is_current_step),
  };
}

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

function mapSubmissionApprovalAssignment(value: unknown): SubmissionApprovalAssignment {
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

function mapSubmissionComment(value: unknown): SubmissionComment {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    author: asString(record.author),
    author_role: asString(record.author_role),
    content: asString(record.content),
    created_at: asString(record.created_at),
  };
}

function mapSubmissionActivity(value: unknown): SubmissionActivity {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    action: asString(record.action),
    actor: asString(record.actor),
    timestamp: asString(record.timestamp),
    details: asString(record.details),
  };
}

function mapSubmissionActionRecord(value: unknown): SubmissionActionRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    action_type: asString(record.action_type),
    reason: asString(record.reason),
    effective_date: asNullableString(record.effective_date),
    comments: asString(record.comments),
    metadata_json: (asRecord(record.metadata_json) ?? {}) as Record<string, unknown>,
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
  };
}

export function mapSubmissionDetailData(value: unknown): SubmissionDetailData {
  const record = asRecord(value) ?? {};
  return {
    submission: mapSubmissionListItem(record.submission),
    tasks: asRecordArray(record.tasks).map(mapSubmissionTask),
    artifacts: asRecordArray(record.artifacts).map(mapSubmissionArtifact),
    approval_steps: asRecordArray(record.approval_steps).map(mapSubmissionApprovalStep),
    approval_groups: asRecordArray(record.approval_groups).map(mapSubmissionApprovalGroup),
    approval_assignments: asRecordArray(record.approval_assignments).map(
      mapSubmissionApprovalAssignment,
    ),
    approval_actions: asRecordArray(record.approval_actions).map(mapSubmissionApprovalAction),
    comments: asRecordArray(record.comments).map(mapSubmissionComment),
    activity_log: asRecordArray(record.activity_log).map(mapSubmissionActivity),
    actions: asRecordArray(record.actions).map(mapSubmissionActionRecord),
  };
}

export function mapPendingApprovalItem(value: unknown): PendingApprovalItem {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_record_id: asString(record.submission_record_id),
    submission_id: asString(record.submission_id),
    report_id: asString(record.report_id),
    report_name: asString(record.report_name),
    payor: asString(record.payor),
    state: asString(record.state),
    lob: asString(record.lob),
    workflow_state: asString(record.workflow_state),
    workflow_step_name: asString(record.workflow_step_name),
    assignment_order: asNumber(record.assignment_order, 1),
    assignee_name: asString(record.assignee_name),
    assignee_role: asString(record.assignee_role),
    assignment_status: asString(record.assignment_status),
    group_mode: asString(record.group_mode),
    group_status: asString(record.group_status),
    due_at: asNullableString(record.due_at),
    reminder_count: asNumber(record.reminder_count),
    is_escalated: asBoolean(record.is_escalated),
    is_delegated: asBoolean(record.is_delegated),
    review_link_status: asString(record.review_link_status),
    submission_due_to_state: asString(record.submission_due_to_state),
    submission_sla_status: asSlaStatus(record.submission_sla_status, 'NORMAL'),
    task_sla_status: asSlaStatus(record.task_sla_status, 'NORMAL'),
    next_due_at: asNullableString(record.next_due_at),
    alert_count: asNumber(record.alert_count),
  };
}
