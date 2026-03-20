/**
 * Breadcrumbs: src > app > lib > rrlms-models > submissionTypes
 * Purpose: Define submission queue and submission detail model shapes for workflow screens.
 * Public contract: Exports submission-facing frontend types used by pages, tabs, and API clients.
 */

import type { SlaStatus } from './sharedTypes';

export type SubmissionListItem = {
  id: string;
  submission_id: string;
  report_id: string;
  report_name: string;
  payor: string;
  state: string;
  lob: string;
  regulatory_body: string;
  frequency: string;
  period_start: string;
  period_end: string;
  workflow_state: string;
  internal_data_ready: string;
  idd: string;
  due_to_plan: string;
  due_to_state: string;
  submitted_date: string | null;
  assigned_analyst: string;
  risk_level: string;
  days_until_due: number;
  report_format: string;
  layout_version: string;
  status: string;
  created_at: string;
  created_by: string;
  updated_at: string;
  is_active: number;
  current_owner_name: string;
  current_owner_role: string;
  current_step_name: string;
  submission_sla_status: SlaStatus;
  approval_sla_status: SlaStatus;
  task_sla_status: SlaStatus;
  next_due_at: string | null;
  alert_count: number;
  open_task_count: number;
  pending_approval_count: number;
  lifecycle_flagged: boolean;
  lifecycle_flag_reason: string;
};

export type SubmissionTask = {
  id: string;
  submission_id: string;
  task_name: string;
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  assignee: string;
  due_date: string;
  created_at: string;
  completed_at: string | null;
  description: string;
  sla_status: SlaStatus;
};

export type SubmissionArtifact = {
  id: string;
  submission_id: string;
  artifact_name: string;
  artifact_url: string;
  artifact_type: string;
  version: string;
  uploaded_by: string;
  uploaded_at: string;
  file_size: string;
  status: string;
};

export type SubmissionApprovalStep = {
  id: string;
  submission_id: string;
  step_order: number;
  step_name: string;
  approver_name: string;
  approver_role: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  approved_at: string | null;
  comments: string;
  due_date: string | null;
  sla_status: SlaStatus;
  is_current_step: boolean;
};

export type SubmissionApprovalGroup = {
  id: string;
  submission_id: string;
  workflow_step_order: number;
  workflow_step_name: string;
  group_key: string;
  group_label: string;
  approval_policy_id: string;
  approval_mode: string;
  any_activation_strategy: string;
  minimum_approvals: number;
  status: string;
  due_at: string | null;
  activated_at: string | null;
  resolved_at: string | null;
  resolved_action: string | null;
  escalation_targets_json: Array<Record<string, unknown>>;
  metadata_json: Record<string, unknown>;
};

export type SubmissionApprovalAssignment = {
  id: string;
  group_id: string;
  submission_id: string;
  workflow_step_order: number;
  workflow_step_name: string;
  assignment_order: number;
  assignee_name: string;
  assignee_email: string | null;
  assignee_role: string;
  assignee_type: string;
  assignment_target_json: Record<string, unknown>;
  is_primary: boolean;
  status: string;
  due_at: string | null;
  activated_at: string | null;
  resolved_at: string | null;
  resolved_action: string | null;
  resolved_comments: string;
  reminder_count: number;
  last_reminded_at: string | null;
  escalated_at: string | null;
  escalated_to_json: Array<Record<string, unknown>>;
  delegated_from_assignment_id: string | null;
  delegate_targets_json: Array<Record<string, unknown>>;
  review_template_id: string | null;
  review_link_token_id: string | null;
  metadata_json: Record<string, unknown>;
};

export type SubmissionApprovalAction = {
  id: string;
  submission_id: string;
  group_id: string;
  assignment_id: string;
  action_type: string;
  actor_id: string;
  actor_name: string;
  actor_email: string;
  actor_role: string;
  comments: string;
  metadata_json: Record<string, unknown>;
  created_at: string;
};

export type SubmissionComment = {
  id: string;
  submission_id: string;
  author: string;
  author_role: string;
  content: string;
  created_at: string;
};

export type SubmissionActivity = {
  id: string;
  submission_id: string;
  action: string;
  actor: string;
  timestamp: string;
  details: string;
};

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

export type SubmissionDetailData = {
  submission: SubmissionListItem;
  tasks: SubmissionTask[];
  artifacts: SubmissionArtifact[];
  approval_steps: SubmissionApprovalStep[];
  approval_groups: SubmissionApprovalGroup[];
  approval_assignments: SubmissionApprovalAssignment[];
  approval_actions: SubmissionApprovalAction[];
  comments: SubmissionComment[];
  activity_log: SubmissionActivity[];
  actions: SubmissionActionRecord[];
};

export type PendingApprovalItem = {
  id: string;
  submission_record_id: string;
  submission_id: string;
  report_id: string;
  report_name: string;
  payor: string;
  state: string;
  lob: string;
  workflow_state: string;
  workflow_step_name: string;
  assignment_order: number;
  assignee_name: string;
  assignee_role: string;
  assignment_status: string;
  group_mode: string;
  group_status: string;
  due_at: string | null;
  reminder_count: number;
  is_escalated: boolean;
  is_delegated: boolean;
  review_link_status: string;
  submission_due_to_state: string;
  submission_sla_status: SlaStatus;
  task_sla_status: SlaStatus;
  next_due_at: string | null;
  alert_count: number;
};
