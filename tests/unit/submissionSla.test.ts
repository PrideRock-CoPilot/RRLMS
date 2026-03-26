import { describe, expect, it } from 'vitest';
import {
  formatSlaStatus,
  getSlaBadgeClass,
  getSubmissionOverallSlaStatus,
  isSubmissionOverdue,
  isSubmissionAtRisk,
} from '@/app/lib/submissionSla';

function makeSummary(
  submission: string = 'NORMAL',
  approval: string = 'NORMAL',
  task: string = 'NORMAL',
) {
  return {
    submission_sla_status: submission as any,
    approval_sla_status: approval as any,
    task_sla_status: task as any,
  };
}

describe('formatSlaStatus', () => {
  it('replaces underscores with spaces', () => {
    expect(formatSlaStatus('AT_RISK')).toBe('AT RISK');
    expect(formatSlaStatus('NORMAL')).toBe('NORMAL');
    expect(formatSlaStatus('COMPLETED')).toBe('COMPLETED');
  });
});

describe('getSlaBadgeClass', () => {
  it('returns red for OVERDUE', () => {
    expect(getSlaBadgeClass('OVERDUE')).toContain('red');
  });

  it('returns amber for AT_RISK', () => {
    expect(getSlaBadgeClass('AT_RISK')).toContain('amber');
  });

  it('returns green for COMPLETED', () => {
    expect(getSlaBadgeClass('COMPLETED')).toContain('green');
  });

  it('returns slate for REJECTED', () => {
    expect(getSlaBadgeClass('REJECTED')).toContain('slate');
  });

  it('returns blue for NORMAL (default)', () => {
    expect(getSlaBadgeClass('NORMAL')).toContain('blue');
  });
});

describe('getSubmissionOverallSlaStatus', () => {
  it('returns REJECTED when submission is REJECTED', () => {
    expect(getSubmissionOverallSlaStatus(makeSummary('REJECTED'))).toBe('REJECTED');
  });

  it('returns REJECTED when approval is REJECTED', () => {
    expect(getSubmissionOverallSlaStatus(makeSummary('NORMAL', 'REJECTED'))).toBe('REJECTED');
  });

  it('returns COMPLETED when submission is COMPLETED', () => {
    expect(getSubmissionOverallSlaStatus(makeSummary('COMPLETED'))).toBe('COMPLETED');
  });

  it('returns OVERDUE when any field is OVERDUE', () => {
    expect(getSubmissionOverallSlaStatus(makeSummary('OVERDUE'))).toBe('OVERDUE');
    expect(getSubmissionOverallSlaStatus(makeSummary('NORMAL', 'OVERDUE'))).toBe('OVERDUE');
    expect(getSubmissionOverallSlaStatus(makeSummary('NORMAL', 'NORMAL', 'OVERDUE'))).toBe('OVERDUE');
  });

  it('returns AT_RISK when any field is AT_RISK but none are worse', () => {
    expect(getSubmissionOverallSlaStatus(makeSummary('AT_RISK'))).toBe('AT_RISK');
    expect(getSubmissionOverallSlaStatus(makeSummary('NORMAL', 'AT_RISK'))).toBe('AT_RISK');
    expect(getSubmissionOverallSlaStatus(makeSummary('NORMAL', 'NORMAL', 'AT_RISK'))).toBe('AT_RISK');
  });

  it('returns NORMAL when all statuses are NORMAL', () => {
    expect(getSubmissionOverallSlaStatus(makeSummary())).toBe('NORMAL');
  });

  it('OVERDUE takes priority over AT_RISK', () => {
    expect(getSubmissionOverallSlaStatus(makeSummary('AT_RISK', 'OVERDUE'))).toBe('OVERDUE');
  });

  it('REJECTED takes priority over OVERDUE', () => {
    expect(getSubmissionOverallSlaStatus(makeSummary('REJECTED', 'OVERDUE'))).toBe('REJECTED');
  });
});

describe('isSubmissionOverdue', () => {
  it('returns true when overall status is OVERDUE', () => {
    expect(isSubmissionOverdue(makeSummary('OVERDUE'))).toBe(true);
  });

  it('returns false when not overdue', () => {
    expect(isSubmissionOverdue(makeSummary('AT_RISK'))).toBe(false);
    expect(isSubmissionOverdue(makeSummary())).toBe(false);
  });
});

describe('isSubmissionAtRisk', () => {
  it('returns true when overall status is AT_RISK', () => {
    expect(isSubmissionAtRisk(makeSummary('AT_RISK'))).toBe(true);
  });

  it('returns false when not at risk', () => {
    expect(isSubmissionAtRisk(makeSummary())).toBe(false);
    expect(isSubmissionAtRisk(makeSummary('OVERDUE'))).toBe(false);
  });
});
