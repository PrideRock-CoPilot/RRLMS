/**
 * Breadcrumbs: src > app > lib > rrlms-models > catalog workflow types
 * Purpose: Define workflow-centric report catalog types shared across editor and runtime mapping code.
 * Public contract: Exports approval-path and workflow-step types re-used by the report catalog model facade.
 */

import type { JsonRecord } from './sharedTypes';

// Section: approval path and workflow steps

export type ApprovalPathStep = {
  step_order: number;
  step_name: string;
  approver_role: string;
  approver_name: string;
  is_required: boolean;
  approver_email: string;
  send_email: boolean;
  email_template_id: string;
  email_sent_at: string | null;
  approval_link: string | null;
};

export type WorkflowStepRecord = {
  step_order: number;
  step_type: 'APPROVAL' | 'TASK' | 'AUTO_ACTION';
  step_name: string;
  assignee_role: string;
  assignee_name: string;
  assignee_email: string;
  is_required: boolean;
  sla_days: number;
  task_description: string;
  send_email: boolean;
  email_template_id: string;
  depends_on_step: number | null;
  auto_complete: boolean;
  approval_policy_id: string | null;
  group_key: string;
  group_label: string;
  approval_mode: 'SEQUENTIAL' | 'ALL' | 'ANY';
  any_activation_strategy: 'ALL_AT_ONCE' | 'PRIMARY_SUBSET_FIRST';
  minimum_approvals: number;
  assignment_targets_json: JsonRecord[];
  delegate_targets_json: JsonRecord[];
  reminder_delay_days: number;
  reminder_interval_days: number;
  escalation_delay_days: number;
  escalation_targets_json: JsonRecord[];
};

export type WorkflowTimeline = {
  analyst_start_days: number;
  manager_review_days: number;
  compliance_review_days: number;
  final_approval_days: number;
  buffer_days: number;
};
