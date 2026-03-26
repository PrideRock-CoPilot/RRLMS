import { describe, expect, it } from 'vitest';
import { mapDashboardData } from '@/app/lib/rrlms-models/dashboardMappers';

describe('mapDashboardData', () => {
  it('maps a full dashboard payload', () => {
    const raw = {
      auth: {
        actor_name: 'Alice',
        actor_role: 'analyst',
        actor_email: 'alice@example.com',
        auth_mode: 'databricks',
      },
      metrics: {
        my_pending_approvals: 3,
        overdue_approvals: 1,
        overdue_tasks: 0,
        overdue_submissions: 2,
        upcoming_deadlines: 5,
      },
      workload_by_state: [
        { state: 'DRAFT', count: 10 },
        { state: 'IN_REVIEW', count: 5 },
      ],
      task_backlog_by_state: [
        { state: 'TX', open_tasks: 4 },
      ],
      pending_approvals: [
        {
          id: 'appr-1',
          submission_record_id: 'rec-1',
          submission_id: 'SID-1',
          report_id: 'RPT-1',
          report_name: 'Q1 Report',
          payor: 'Acme',
          state: 'TX',
          lob: 'Commercial',
          workflow_state: 'PENDING_APPROVAL',
          workflow_step_name: 'Final',
          assignment_order: 1,
          assignee_name: 'Bob',
          assignee_role: 'Reviewer',
          assignment_status: 'ACTIVE',
          group_mode: 'ANY',
          group_status: 'ACTIVE',
          due_at: null,
          reminder_count: 0,
          is_escalated: false,
          is_delegated: false,
          review_link_status: '',
          submission_due_to_state: '',
          submission_sla_status: 'NORMAL',
          task_sla_status: 'NORMAL',
          next_due_at: null,
          alert_count: 0,
        },
      ],
      upcoming_deadlines: [
        {
          id: 'dl-1',
          submission_id: 'SID-2',
          report_name: 'Annual Filing',
          current_step_name: 'Data Collection',
          current_owner_name: 'Charlie',
          next_due_at: '2024-07-01T00:00:00Z',
          submission_sla_status: 'AT_RISK',
          approval_sla_status: 'NORMAL',
          task_sla_status: 'NORMAL',
        },
      ],
    };

    const result = mapDashboardData(raw);

    expect(result.auth.actor_name).toBe('Alice');
    expect(result.auth.auth_mode).toBe('databricks');
    expect(result.metrics.my_pending_approvals).toBe(3);
    expect(result.metrics.overdue_submissions).toBe(2);
    expect(result.workload_by_state).toHaveLength(2);
    expect(result.workload_by_state[0]).toEqual({ state: 'DRAFT', count: 10 });
    expect(result.task_backlog_by_state).toHaveLength(1);
    expect(result.task_backlog_by_state[0].open_tasks).toBe(4);
    expect(result.pending_approvals).toHaveLength(1);
    expect(result.pending_approvals[0].assignee_name).toBe('Bob');
    expect(result.upcoming_deadlines).toHaveLength(1);
    expect(result.upcoming_deadlines[0].submission_sla_status).toBe('AT_RISK');
  });

  it('handles null input gracefully', () => {
    const result = mapDashboardData(null);
    expect(result.auth.actor_name).toBe('');
    expect(result.metrics.my_pending_approvals).toBe(0);
    expect(result.workload_by_state).toEqual([]);
    expect(result.pending_approvals).toEqual([]);
    expect(result.upcoming_deadlines).toEqual([]);
  });

  it('handles empty nested objects', () => {
    const result = mapDashboardData({ auth: {}, metrics: {} });
    expect(result.auth.actor_name).toBe('');
    expect(result.metrics.overdue_tasks).toBe(0);
  });
});
