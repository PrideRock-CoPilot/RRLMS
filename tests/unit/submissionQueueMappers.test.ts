import { describe, expect, it } from 'vitest';
import {
  mapSubmissionListItem,
  mapPendingApprovalItem,
} from '@/app/lib/rrlms-models/submissionQueueMappers';

describe('mapSubmissionListItem', () => {
  it('maps a complete API record to typed fields', () => {
    const raw = {
      id: 'sub-001',
      submission_id: 'SID-001',
      report_id: 'RPT-001',
      report_name: 'Monthly Stats',
      payor: 'Acme',
      state: 'TX',
      lob: 'Commercial',
      regulatory_body: 'CMS',
      frequency: 'Monthly',
      period_start: '2024-01-01',
      period_end: '2024-01-31',
      workflow_state: 'IN_REVIEW',
      internal_data_ready: 'Yes',
      idd: '2024-01-15',
      due_to_plan: '2024-02-10',
      due_to_state: '2024-02-15',
      submitted_date: '2024-01-20',
      assigned_analyst: 'Alice',
      risk_level: 'Medium',
      days_until_due: 14,
      report_format: 'XLSX',
      layout_version: '2.1',
      status: 'Active',
      created_at: '2024-01-01T00:00:00Z',
      created_by: 'system',
      updated_at: '2024-01-20T10:00:00Z',
      is_active: 1,
      current_owner_name: 'Bob',
      current_owner_role: 'Reviewer',
      current_step_name: 'Compliance Review',
      submission_sla_status: 'AT_RISK',
      approval_sla_status: 'NORMAL',
      task_sla_status: 'NORMAL',
      next_due_at: '2024-02-10T00:00:00Z',
      alert_count: 2,
      open_task_count: 3,
      pending_approval_count: 1,
      lifecycle_flagged: true,
      lifecycle_flag_reason: 'Missing data',
    };

    const result = mapSubmissionListItem(raw);

    expect(result.id).toBe('sub-001');
    expect(result.report_name).toBe('Monthly Stats');
    expect(result.days_until_due).toBe(14);
    expect(result.submission_sla_status).toBe('AT_RISK');
    expect(result.lifecycle_flagged).toBe(true);
    expect(result.submitted_date).toBe('2024-01-20');
    expect(result.alert_count).toBe(2);
    expect(result.next_due_at).toBe('2024-02-10T00:00:00Z');
  });

  it('handles null input gracefully', () => {
    const result = mapSubmissionListItem(null);
    expect(result.id).toBe('');
    expect(result.days_until_due).toBe(0);
    expect(result.submission_sla_status).toBe('NORMAL');
    expect(result.lifecycle_flagged).toBe(false);
    expect(result.submitted_date).toBeNull();
    expect(result.next_due_at).toBeNull();
  });

  it('handles undefined input gracefully', () => {
    const result = mapSubmissionListItem(undefined);
    expect(result.id).toBe('');
    expect(result.report_name).toBe('');
  });

  it('coerces numeric strings in number fields', () => {
    const result = mapSubmissionListItem({
      days_until_due: '7',
      alert_count: '5',
    });
    expect(result.days_until_due).toBe(7);
    expect(result.alert_count).toBe(5);
  });
});

describe('mapPendingApprovalItem', () => {
  it('maps an approval inbox record', () => {
    const raw = {
      id: 'appr-001',
      submission_record_id: 'rec-001',
      submission_id: 'SID-001',
      report_id: 'RPT-001',
      report_name: 'Quarterly Filing',
      payor: 'HealthCo',
      state: 'CA',
      lob: 'Medicare',
      workflow_state: 'PENDING_APPROVAL',
      workflow_step_name: 'Final Review',
      assignment_order: 2,
      assignee_name: 'Charlie',
      assignee_role: 'Compliance',
      assignment_status: 'ACTIVE',
      group_mode: 'ANY',
      group_status: 'ACTIVE',
      due_at: '2024-03-01T00:00:00Z',
      reminder_count: 1,
      is_escalated: false,
      is_delegated: 0,
      review_link_status: 'PENDING',
      submission_due_to_state: '2024-03-15',
      submission_sla_status: 'NORMAL',
      task_sla_status: 'AT_RISK',
      next_due_at: null,
      alert_count: 0,
    };

    const result = mapPendingApprovalItem(raw);

    expect(result.id).toBe('appr-001');
    expect(result.assignee_name).toBe('Charlie');
    expect(result.assignment_order).toBe(2);
    expect(result.is_escalated).toBe(false);
    expect(result.is_delegated).toBe(false);
    expect(result.task_sla_status).toBe('AT_RISK');
    expect(result.next_due_at).toBeNull();
  });

  it('handles null input gracefully', () => {
    const result = mapPendingApprovalItem(null);
    expect(result.id).toBe('');
    expect(result.assignment_order).toBe(1);
    expect(result.is_escalated).toBe(false);
    expect(result.submission_sla_status).toBe('NORMAL');
  });
});
