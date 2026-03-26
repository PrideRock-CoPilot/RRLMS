/**
 * Breadcrumbs: src > app > lib > rrlms-models > submissionTypes
 * Purpose: Define submission queue and submission detail model shapes for workflow screens.
 * Public contract: Exports submission-facing frontend types used by pages, tabs, and API clients.
 */

import type { SlaStatus } from './sharedTypes';
import type {
  SubmissionApprovalAction,
  SubmissionApprovalAssignment,
  SubmissionApprovalGroup,
} from './submissionApprovalTypes';
import type {
  SubmissionActionRecord,
  SubmissionAttestationRecord,
  SubmissionCorrectiveActionRecord,
  SubmissionEvidenceRecord,
  SubmissionExternalEventRecord,
} from './submissionGovernanceTypes';
export type {
  SubmissionApprovalAction,
  SubmissionApprovalAssignment,
  SubmissionApprovalGroup,
} from './submissionApprovalTypes';
export type {
  SubmissionActionRecord,
  SubmissionAttestationRecord,
  SubmissionCorrectiveActionRecord,
  SubmissionEvidenceRecord,
  SubmissionExternalEventRecord,
} from './submissionGovernanceTypes';

// Section: submission queue and work item types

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

// Section: submission detail and inbox types

export type SubmissionDetailData = {
  submission: SubmissionListItem;
  tasks: SubmissionTask[];
  artifacts: SubmissionArtifact[];
  approval_groups: SubmissionApprovalGroup[];
  approval_assignments: SubmissionApprovalAssignment[];
  approval_actions: SubmissionApprovalAction[];
  comments: SubmissionComment[];
  activity_log: SubmissionActivity[];
  actions: SubmissionActionRecord[];
  attestations: SubmissionAttestationRecord[];
  external_events: SubmissionExternalEventRecord[];
  evidence: SubmissionEvidenceRecord[];
  corrective_actions: SubmissionCorrectiveActionRecord[];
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
