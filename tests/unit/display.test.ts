import { describe, expect, it } from 'vitest';
import {
  displayWorkflowState,
  formatReportingPeriod,
} from '@/app/lib/rrlms-models/display';

describe('displayWorkflowState', () => {
  it('replaces underscores with spaces', () => {
    expect(displayWorkflowState('PENDING_REVIEW')).toBe('PENDING REVIEW');
    expect(displayWorkflowState('DATA_COLLECTION')).toBe('DATA COLLECTION');
  });

  it('returns single-word states unchanged', () => {
    expect(displayWorkflowState('DRAFT')).toBe('DRAFT');
  });

  it('handles empty string', () => {
    expect(displayWorkflowState('')).toBe('');
  });
});

describe('formatReportingPeriod', () => {
  it('formats monthly period as "Month Year"', () => {
    const result = formatReportingPeriod({
      period_start: '2024-03-01',
      period_end: '2024-03-31',
      frequency: 'Monthly',
    });
    expect(result).toContain('March');
    expect(result).toContain('2024');
  });

  it('formats quarterly period as "Q# Year"', () => {
    const result = formatReportingPeriod({
      period_start: '2024-07-01',
      period_end: '2024-09-30',
      frequency: 'Quarterly',
    });
    expect(result).toBe('Q3 2024');
  });

  it('formats Q1 correctly', () => {
    expect(
      formatReportingPeriod({
        period_start: '2024-01-01',
        period_end: '2024-03-31',
        frequency: 'Quarterly',
      }),
    ).toBe('Q1 2024');
  });

  it('formats annually as year only', () => {
    expect(
      formatReportingPeriod({
        period_start: '2024-01-01',
        period_end: '2024-12-31',
        frequency: 'Annually',
      }),
    ).toBe('2024');
  });

  it('falls back to date range for unknown frequency', () => {
    expect(
      formatReportingPeriod({
        period_start: '2024-01-01',
        period_end: '2024-06-30',
        frequency: 'Ad-Hoc',
      }),
    ).toBe('2024-01-01 to 2024-06-30');
  });

  it('returns period_start alone if period_end is missing', () => {
    expect(
      formatReportingPeriod({
        period_start: '2024-01-01',
        period_end: '',
        frequency: 'Ad-Hoc',
      }),
    ).toBe('2024-01-01');
  });

  it('returns empty string when both dates are empty', () => {
    expect(
      formatReportingPeriod({
        period_start: '',
        period_end: '',
        frequency: 'Monthly',
      }),
    ).toBe('');
  });
});
