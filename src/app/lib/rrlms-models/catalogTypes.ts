/**
 * Breadcrumbs: src > app > lib > rrlms-models > catalogTypes
 * Purpose: Define catalog, layout, workflow, and email model shapes used by report configuration flows.
 * Public contract: Exports catalog-facing frontend types consumed by pages, API clients, and mappers.
 */

import type { Frequency, JsonRecord } from './sharedTypes';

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

export type LayoutTemplateRecord = {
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
  effective_date: string | null;
  expiration_date: string | null;
  created_at: string;
  created_by: string;
  is_active: boolean;
};

export type SqlQueryRecord = {
  id: string;
  query_text: string;
  version: string;
  change_description: string;
  created_at: string;
  created_by: string;
  is_active: boolean;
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

export type StorageLinkRecord = {
  id: string;
  link_type: string;
  link_url: string;
  link_name: string;
  description: string;
  created_at: string;
  is_active: boolean;
};

export type ReportNote = {
  id: string;
  content: string;
  author: string;
  created_at: string;
  is_pinned: boolean;
};

export type ReportComment = {
  id: string;
  content: string;
  author: string;
  author_role: string;
  created_at: string;
  tab_context: string;
};

export type EmailTemplateRecord = {
  id?: string;
  name?: string;
  subject: string;
  logo_url?: string;
  brand_color?: string;
  blocks_json: JsonRecord[];
};

export type EmailTemplateSummary = {
  id: string;
  name: string;
  subject: string;
  logoUrl: string;
  brandColor: string;
  blocks: JsonRecord[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
};

export type CatalogReport = {
  id: string;
  report_name: string;
  payor: string;
  state: string;
  lob: string;
  regulatory_body: string;
  frequency: Frequency;
  due_day: number | null;
  sla_profile_id: string | null;
  description: string;
  queries: string;
  report_formats: string[];
  submission_channel: string;
  layout_version: string;
  approval_path: ApprovalPathStep[];
  workflow_steps: WorkflowStepRecord[];
  is_active: number;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  deactivated_at: string | null;
  deactivated_by: string | null;
};

export type CatalogEditorData = CatalogReport & {
  selected_layout_template_id: string;
  workflow_timeline: WorkflowTimeline;
  approvalPolicies?: Array<Record<string, unknown>>;
  layout_templates: LayoutTemplateRecord[];
  sql_queries: SqlQueryRecord[];
  storage_links: StorageLinkRecord[];
  notes: ReportNote[];
  comments: ReportComment[];
  email_template: EmailTemplateRecord | null;
};
