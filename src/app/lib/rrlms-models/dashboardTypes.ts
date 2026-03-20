/**
 * Breadcrumbs: src > app > lib > rrlms-models > dashboardTypes
 * Purpose: Define dashboard summary model shapes for the home screen workload views.
 * Public contract: Exports dashboard-facing frontend types consumed by the dashboard page.
 */

import type { SlaStatus } from './sharedTypes';
import type { PendingApprovalItem } from './submissionTypes';

export type DashboardMetricSet = {
  my_pending_approvals: number;
  overdue_approvals: number;
  overdue_tasks: number;
  overdue_submissions: number;
  upcoming_deadlines: number;
};

export type DashboardStateRow = {
  state: string;
  count: number;
};

export type DashboardTaskBacklogRow = {
  state: string;
  open_tasks: number;
};

export type DashboardDeadlineItem = {
  id: string;
  submission_id: string;
  report_name: string;
  current_step_name: string;
  current_owner_name: string;
  next_due_at: string | null;
  submission_sla_status: SlaStatus;
  approval_sla_status: SlaStatus;
  task_sla_status: SlaStatus;
};

export type DashboardData = {
  auth: {
    actor_name: string;
    actor_role: string;
    actor_email: string;
    auth_mode: string;
  };
  metrics: DashboardMetricSet;
  workload_by_state: DashboardStateRow[];
  task_backlog_by_state: DashboardTaskBacklogRow[];
  pending_approvals: PendingApprovalItem[];
  upcoming_deadlines: DashboardDeadlineItem[];
};
