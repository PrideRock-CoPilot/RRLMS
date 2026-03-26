/**
 * Breadcrumbs: src > app > lib > rrlms-models > submission approval types
 * Purpose: Define native approval runtime types used by submission detail and approval inbox flows.
 * Public contract: Exports approval group, assignment, and action shapes re-used by the submission model facade.
 */

// Section: approval runtime types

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
  action_mode: "DIRECT" | "OVERRIDE" | "NONE";
  can_take_action: boolean;
  can_override: boolean;
  requires_override_reason: boolean;
  can_send_reminder: boolean;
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
