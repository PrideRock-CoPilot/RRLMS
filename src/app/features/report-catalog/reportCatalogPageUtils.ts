/**
 * Breadcrumbs: src > app > features > report catalog > page utils
 * Purpose: Hold small page-level helpers for filtering, sorting, and default submission form state.
 * Public contract: Exports Report Catalog page utilities used by the route entry and sibling view modules.
 */

import {
  type CatalogReport,
  type SubmissionListItem,
} from "../../lib/rrlmsModels";
import { formatSlaStatus, getSubmissionOverallSlaStatus } from "../../lib/submissionSla";


// Section: page utilities

export type SubmissionFormState = {
  period_start: string;
  period_end: string;
  report_format: string;
  submission_date: string;
  comments: string;
  artifact_url: string;
};

export function todayIso() {
  return new Date().toISOString().split("T")[0];
}

export function createSubmissionFormState(
  report?: CatalogReport | null,
): SubmissionFormState {
  return {
    period_start: todayIso(),
    period_end: todayIso(),
    report_format: report?.report_formats[0] || "",
    submission_date: todayIso(),
    comments: "",
    artifact_url: "",
  };
}

export function filterCatalogReports(
  reports: CatalogReport[],
  searchTerm: string,
  showInactive: boolean,
) {
  const normalizedSearch = searchTerm.toLowerCase();

  return reports.filter((report) => {
    const matchesSearch =
      report.report_name.toLowerCase().includes(normalizedSearch) ||
      report.id.toLowerCase().includes(normalizedSearch) ||
      report.payor.toLowerCase().includes(normalizedSearch) ||
      report.state.toLowerCase().includes(normalizedSearch) ||
      report.regulatory_body.toLowerCase().includes(normalizedSearch);

    return matchesSearch && (showInactive || report.is_active === 1);
  });
}

export function sortReportSubmissions(reportHistory: SubmissionListItem[]) {
  return [...reportHistory].sort((left, right) =>
    right.due_to_state.localeCompare(left.due_to_state),
  );
}

export function formatSubmissionStatus(submission: SubmissionListItem) {
  return formatSlaStatus(getSubmissionOverallSlaStatus(submission));
}
