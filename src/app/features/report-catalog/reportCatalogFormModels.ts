/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog form models
 * Purpose: Define the local report-catalog editor state shapes used across feature hooks and tabs.
 * Public contract: Exports report-catalog form types shared by the page hook, loader, and tab components.
 */
import type { Frequency } from '../../lib/rrlms-models/sharedTypes';

export type WorkflowStep = {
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
  depends_on_step?: number | null;
  auto_complete?: boolean;
  approval_policy_id: string | null;
  group_key: string;
  group_label: string;
  approval_mode: 'SEQUENTIAL' | 'ALL' | 'ANY';
  any_activation_strategy: 'ALL_AT_ONCE' | 'PRIMARY_SUBSET_FIRST';
  minimum_approvals: number;
  assignment_targets_json: Array<Record<string, unknown>>;
  delegate_targets_json: Array<Record<string, unknown>>;
  reminder_delay_days: number;
  reminder_interval_days: number;
  escalation_delay_days: number;
  escalation_targets_json: Array<Record<string, unknown>>;
};

export type LayoutColumn = {
  id: string;
  column_name: string;
  custom_header: string;
  data_type: string;
  is_required: boolean;
  max_length: string;
  description: string;
  validation_rules: string;
};

export type LayoutSection = {
  id: string;
  section_type: string;
  section_name: string;
  columns: LayoutColumn[];
  chart_type?: string;
  aggregation_type?: string;
};

export type LayoutTemplate = {
  id: string;
  template_name: string;
  version: string;
  delimiter: string;
  include_headers: boolean;
  custom_header_row: string;
  include_footers: boolean;
  footer_content: string;
  filename_pattern: string;
  sections: LayoutSection[];
  effective_date: Date | null;
  expiration_date: Date | null;
  created_at: string;
  created_by: string;
  is_active: boolean;
};

export type SQLQuery = {
  id: string;
  query_text: string;
  version: string;
  change_description: string;
  created_at: string;
  created_by: string;
  is_active: boolean;
};

export type WorkflowTimeline = {
  analyst_start_days: number;
  manager_review_days: number;
  compliance_review_days: number;
  final_approval_days: number;
  buffer_days: number;
};

export type StorageLink = {
  id: string;
  link_type: string;
  link_url: string;
  link_name: string;
  description: string;
  created_at: string;
};

export type Note = {
  id: string;
  content: string;
  author: string;
  created_at: string;
  is_pinned: boolean;
};

export type Comment = {
  id: string;
  content: string;
  author: string;
  author_role: string;
  created_at: string;
  tab_context: string;
};

export type EmailTemplate = {
  subject: string;
  body: string;
  include_submission_details: boolean;
  include_approval_deadline: boolean;
  logo_url: string;
  brand_color: string;
  blocks_json: Record<string, unknown>[];
};

export type FormData = {
  id: string;
  report_name: string;
  payor: string;
  state: string;
  lob: string;
  regulatory_body: string;
  frequency: Frequency;
  due_day: string;
  sla_profile_id: string;
  description: string;
  report_formats: string;
  submission_channel: string;
  selected_layout_template_id: string;
};
