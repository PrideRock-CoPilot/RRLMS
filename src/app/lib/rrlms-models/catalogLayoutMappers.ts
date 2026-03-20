/**
 * Breadcrumbs: src > app > lib > rrlms-models > catalogLayoutMappers
 * Purpose: Map catalog layout and workflow payload fragments into typed frontend records.
 * Public contract: Exports reusable mapper functions for approval paths, layout templates, SQL queries, and timelines.
 */

import type {
  ApprovalPathStep,
  LayoutColumn,
  LayoutSection,
  LayoutTemplateRecord,
  SqlQueryRecord,
  WorkflowStepRecord,
  WorkflowTimeline,
} from './catalogTypes';
import {
  asBoolean,
  asNullableNumber,
  asNullableString,
  asNumber,
  asRecord,
  asRecordArray,
  asString,
} from './valueCoercion';

export function mapApprovalPathStep(value: unknown): ApprovalPathStep {
  const record = asRecord(value) ?? {};
  return {
    step_order: asNumber(record.step_order, 1),
    step_name: asString(record.step_name, 'Approval'),
    approver_role: asString(record.approver_role),
    approver_name: asString(record.approver_name),
    is_required: asBoolean(record.is_required),
    approver_email: asString(record.approver_email),
    send_email: asBoolean(record.send_email),
    email_template_id: asString(record.email_template_id, 'TMPL-DEFAULT'),
    email_sent_at: asNullableString(record.email_sent_at),
    approval_link: asNullableString(record.approval_link),
  };
}

function mapLayoutColumn(value: unknown): LayoutColumn {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    column_name: asString(record.column_name),
    custom_header: asString(record.custom_header),
    data_type: asString(record.data_type, 'TEXT'),
    is_required: asBoolean(record.is_required),
    max_length: asString(record.max_length),
    description: asString(record.description),
    validation_rules: asString(record.validation_rules),
  };
}

function mapLayoutSection(value: unknown): LayoutSection {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    section_type: asString(record.section_type, 'TABLE'),
    section_name: asString(record.section_name),
    columns: asRecordArray(record.columns).map(mapLayoutColumn),
    chart_type: asNullableString(record.chart_type) ?? undefined,
    aggregation_type: asNullableString(record.aggregation_type) ?? undefined,
  };
}

export function mapLayoutTemplateRecord(value: unknown): LayoutTemplateRecord {
  const record = asRecord(value) ?? {};
  const sections = record.sections ?? record.sections_json;
  return {
    id: asString(record.id),
    template_name: asString(record.template_name, 'Layout Template'),
    version: asString(record.version, 'v1.0.0'),
    delimiter: asString(record.delimiter, ','),
    include_headers: asBoolean(record.include_headers),
    custom_header_row: asString(record.custom_header_row),
    include_footers: asBoolean(record.include_footers),
    footer_content: asString(record.footer_content),
    filename_pattern: asString(record.filename_pattern),
    sections: asRecordArray(sections).map(mapLayoutSection),
    effective_date: asNullableString(record.effective_date),
    expiration_date: asNullableString(record.expiration_date),
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
    is_active: asBoolean(record.is_active),
  };
}

export function mapSqlQueryRecord(value: unknown): SqlQueryRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    query_text: asString(record.query_text),
    version: asString(record.version, 'v1.0.0'),
    change_description: asString(record.change_description),
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
    is_active: asBoolean(record.is_active),
  };
}

export function mapWorkflowStepRecord(value: unknown): WorkflowStepRecord {
  const record = asRecord(value) ?? {};
  return {
    step_order: asNumber(record.step_order),
    step_type: asString(record.step_type, 'TASK') as WorkflowStepRecord['step_type'],
    step_name: asString(record.step_name),
    assignee_role: asString(record.assignee_role),
    assignee_name: asString(record.assignee_name),
    assignee_email: asString(record.assignee_email),
    is_required: asBoolean(record.is_required),
    sla_days: asNumber(record.sla_days, 1),
    task_description: asString(record.task_description),
    send_email: asBoolean(record.send_email),
    email_template_id: asString(record.email_template_id, 'TMPL-DEFAULT'),
    depends_on_step: asNullableNumber(record.depends_on_step),
    auto_complete: asBoolean(record.auto_complete),
    approval_policy_id: asNullableString(record.approval_policy_id),
    group_key: asString(record.group_key),
    group_label: asString(record.group_label),
    approval_mode: asString(record.approval_mode, 'SEQUENTIAL') as WorkflowStepRecord['approval_mode'],
    any_activation_strategy: asString(record.any_activation_strategy, 'ALL_AT_ONCE') as WorkflowStepRecord['any_activation_strategy'],
    minimum_approvals: asNumber(record.minimum_approvals, 1),
    assignment_targets_json: asRecordArray(record.assignment_targets_json),
    delegate_targets_json: asRecordArray(record.delegate_targets_json),
    reminder_delay_days: asNumber(record.reminder_delay_days),
    reminder_interval_days: asNumber(record.reminder_interval_days),
    escalation_delay_days: asNumber(record.escalation_delay_days),
    escalation_targets_json: asRecordArray(record.escalation_targets_json),
  };
}

export function mapWorkflowTimeline(value: unknown): WorkflowTimeline {
  const record = asRecord(value) ?? {};
  return {
    analyst_start_days: asNumber(record.analyst_start_days, 7),
    manager_review_days: asNumber(record.manager_review_days, 3),
    compliance_review_days: asNumber(record.compliance_review_days, 2),
    final_approval_days: asNumber(record.final_approval_days, 2),
    buffer_days: asNumber(record.buffer_days, 1),
  };
}
