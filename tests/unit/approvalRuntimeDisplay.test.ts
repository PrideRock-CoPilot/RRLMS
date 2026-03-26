import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import {
  formatApprovalRuntimeValue,
  isApprovalAssignmentActionable,
  getApprovalAssignmentStatusBadge,
  getApprovalGroupStatusBadge,
  getApprovalDueSlaStatus,
  getApprovalDueBadge,
} from '@/app/lib/approvalRuntimeDisplay';

describe('formatApprovalRuntimeValue', () => {
  it('title-cases words separated by underscores', () => {
    expect(formatApprovalRuntimeValue('CLARIFICATION_REQUESTED')).toBe('Clarification Requested');
    expect(formatApprovalRuntimeValue('REWORK_REQUESTED')).toBe('Rework Requested');
  });

  it('handles single words', () => {
    expect(formatApprovalRuntimeValue('APPROVED')).toBe('Approved');
    expect(formatApprovalRuntimeValue('PENDING')).toBe('Pending');
  });

  it('handles empty string', () => {
    expect(formatApprovalRuntimeValue('')).toBe('');
  });
});

describe('isApprovalAssignmentActionable', () => {
  it('returns true for ACTIVE', () => {
    expect(isApprovalAssignmentActionable('ACTIVE')).toBe(true);
  });

  it('returns true for ESCALATED', () => {
    expect(isApprovalAssignmentActionable('ESCALATED')).toBe(true);
  });

  it('returns false for non-actionable statuses', () => {
    expect(isApprovalAssignmentActionable('APPROVED')).toBe(false);
    expect(isApprovalAssignmentActionable('PENDING')).toBe(false);
    expect(isApprovalAssignmentActionable('DENIED')).toBe(false);
  });
});

describe('getApprovalAssignmentStatusBadge', () => {
  it.each([
    ['APPROVED', 'green', 'Approved'],
    ['DENIED', 'red', 'Denied'],
    ['CLARIFICATION_REQUESTED', 'amber', 'Clarification Requested'],
    ['REWORK_REQUESTED', 'orange', 'Rework Requested'],
    ['ESCALATED', 'purple', 'Escalated'],
    ['DELEGATED', 'sky', 'Delegated'],
    ['REASSIGNED', 'cyan', 'Reassigned'],
    ['ISSUE_NOTED', 'yellow', 'Issue Noted'],
    ['ACTIVE', 'emerald', 'Active'],
    ['PENDING', 'gray', 'Pending'],
  ] as const)('returns correct badge for %s', (status, colorToken, label) => {
    const badge = getApprovalAssignmentStatusBadge(status);
    expect(badge.className).toContain(colorToken);
    expect(badge.label).toBe(label);
  });

  it('falls back to gray with formatted label for unknown status', () => {
    const badge = getApprovalAssignmentStatusBadge('SOME_UNKNOWN');
    expect(badge.className).toContain('gray');
    expect(badge.label).toBe('Some Unknown');
  });

  it('falls back to "Pending" label for empty status', () => {
    const badge = getApprovalAssignmentStatusBadge('');
    expect(badge.label).toBe('Pending');
  });
});

describe('getApprovalGroupStatusBadge', () => {
  it.each([
    ['APPROVED', 'green', 'Approved'],
    ['DENIED', 'red', 'Denied'],
    ['CLARIFICATION_REQUESTED', 'amber', 'Clarification Requested'],
    ['REWORK_REQUESTED', 'orange', 'Rework Requested'],
    ['ACTIVE', 'emerald', 'Active'],
    ['PENDING', 'gray', 'Pending'],
  ] as const)('returns correct badge for %s', (status, colorToken, label) => {
    const badge = getApprovalGroupStatusBadge(status);
    expect(badge.className).toContain(colorToken);
    expect(badge.label).toBe(label);
  });
});

describe('getApprovalDueSlaStatus', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Fixed reference: 2024-06-15T12:00:00Z
    vi.setSystemTime(new Date('2024-06-15T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns NORMAL for null due date', () => {
    expect(getApprovalDueSlaStatus(null)).toBe('NORMAL');
  });

  it('returns NORMAL for invalid date string', () => {
    expect(getApprovalDueSlaStatus('not-a-date')).toBe('NORMAL');
  });

  it('returns OVERDUE when due date is in the past', () => {
    expect(getApprovalDueSlaStatus('2024-06-14T00:00:00Z')).toBe('OVERDUE');
  });

  it('returns AT_RISK when due date is within 2 days', () => {
    expect(getApprovalDueSlaStatus('2024-06-16T12:00:00Z')).toBe('AT_RISK');
  });

  it('returns NORMAL when due date is more than 2 days away', () => {
    expect(getApprovalDueSlaStatus('2024-06-20T00:00:00Z')).toBe('NORMAL');
  });
});

describe('getApprovalDueBadge', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-06-15T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns Overdue badge for past dates', () => {
    const badge = getApprovalDueBadge('2024-06-10T00:00:00Z');
    expect(badge.label).toBe('Overdue');
    expect(badge.className).toContain('red');
  });

  it('returns At Risk badge for dates within 2 days', () => {
    const badge = getApprovalDueBadge('2024-06-17T00:00:00Z');
    expect(badge.label).toBe('At Risk');
    expect(badge.className).toContain('amber');
  });

  it('returns On Track badge for dates far ahead', () => {
    const badge = getApprovalDueBadge('2024-07-01T00:00:00Z');
    expect(badge.label).toBe('On Track');
    expect(badge.className).toContain('blue');
  });

  it('returns On Track for null due date', () => {
    const badge = getApprovalDueBadge(null);
    expect(badge.label).toBe('On Track');
  });
});
