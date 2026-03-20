/**
 * Breadcrumbs: src > app > lib > rrlms-models > display
 * Purpose: Format workflow and reporting period values for consistent UI display.
 * Public contract: Exports shared display helpers used by queue, inbox, and detail screens.
 */

import type { SubmissionListItem } from './submissionTypes';

export function displayWorkflowState(state: string): string {
  return state.replace(/_/g, ' ');
}

export function formatReportingPeriod(
  submission: Pick<SubmissionListItem, 'period_start' | 'period_end' | 'frequency'>,
): string {
  const start = new Date(`${submission.period_start}T00:00:00`);

  if (!Number.isNaN(start.getTime())) {
    if (submission.frequency === 'Monthly') {
      return start.toLocaleDateString(undefined, {
        month: 'long',
        year: 'numeric',
      });
    }

    if (submission.frequency === 'Quarterly') {
      const quarter = Math.floor(start.getMonth() / 3) + 1;
      return `Q${quarter} ${start.getFullYear()}`;
    }

    if (submission.frequency === 'Annually') {
      return String(start.getFullYear());
    }
  }

  if (submission.period_start && submission.period_end) {
    return `${submission.period_start} to ${submission.period_end}`;
  }

  return submission.period_start || submission.period_end || '';
}
