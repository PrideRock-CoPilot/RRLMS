/**
 * Breadcrumbs: src > app > lib > rrlms-models > submission queue mappers
 * Purpose: Map submission queue and approval inbox payloads into typed frontend records.
 * Public contract: Exports mapper functions for list and inbox views used by the submission model facade.
 */

import type {
  PendingApprovalItem,
  SubmissionListItem,
} from './submissionTypes';
import {
  asBoolean,
  asNullableString,
  asNumber,
  asRecord,
  asSlaStatus,
  asString,
} from './valueCoercion';

// Section: submission queue mappers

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

// Section: approval inbox mappers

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
