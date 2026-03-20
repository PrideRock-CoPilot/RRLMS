/**
 * Breadcrumbs: src > app > lib > rrlms-models > dashboardMappers
 * Purpose: Map dashboard payloads into typed workload and deadline models.
 * Public contract: Exports the dashboard data mapper used by the landing page.
 */

import type {
  DashboardData,
  DashboardDeadlineItem,
  DashboardStateRow,
  DashboardTaskBacklogRow,
} from './dashboardTypes';
import { mapPendingApprovalItem } from './submissionMappers';
import {
  asNullableString,
  asNumber,
  asRecord,
  asRecordArray,
  asSlaStatus,
  asString,
} from './valueCoercion';

function mapDashboardStateRow(value: unknown): DashboardStateRow {
  const record = asRecord(value) ?? {};
  return {
    state: asString(record.state),
    count: asNumber(record.count),
  };
}

function mapDashboardTaskBacklogRow(value: unknown): DashboardTaskBacklogRow {
  const record = asRecord(value) ?? {};
  return {
    state: asString(record.state),
    open_tasks: asNumber(record.open_tasks),
  };
}

function mapDashboardDeadlineItem(value: unknown): DashboardDeadlineItem {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    submission_id: asString(record.submission_id),
    report_name: asString(record.report_name),
    current_step_name: asString(record.current_step_name),
    current_owner_name: asString(record.current_owner_name),
    next_due_at: asNullableString(record.next_due_at),
    submission_sla_status: asSlaStatus(record.submission_sla_status, 'NORMAL'),
    approval_sla_status: asSlaStatus(record.approval_sla_status, 'NORMAL'),
    task_sla_status: asSlaStatus(record.task_sla_status, 'NORMAL'),
  };
}

export function mapDashboardData(value: unknown): DashboardData {
  const record = asRecord(value) ?? {};
  const auth = asRecord(record.auth) ?? {};
  const metrics = asRecord(record.metrics) ?? {};
  return {
    auth: {
      actor_name: asString(auth.actor_name),
      actor_role: asString(auth.actor_role),
      actor_email: asString(auth.actor_email),
      auth_mode: asString(auth.auth_mode),
    },
    metrics: {
      my_pending_approvals: asNumber(metrics.my_pending_approvals),
      overdue_approvals: asNumber(metrics.overdue_approvals),
      overdue_tasks: asNumber(metrics.overdue_tasks),
      overdue_submissions: asNumber(metrics.overdue_submissions),
      upcoming_deadlines: asNumber(metrics.upcoming_deadlines),
    },
    workload_by_state: asRecordArray(record.workload_by_state).map(mapDashboardStateRow),
    task_backlog_by_state: asRecordArray(record.task_backlog_by_state).map(
      mapDashboardTaskBacklogRow,
    ),
    pending_approvals: asRecordArray(record.pending_approvals).map(mapPendingApprovalItem),
    upcoming_deadlines: asRecordArray(record.upcoming_deadlines).map(
      mapDashboardDeadlineItem,
    ),
  };
}
