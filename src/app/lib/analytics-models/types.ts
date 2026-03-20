/**
 * Breadcrumbs: src > app > lib > analytics-models > types
 * Purpose: Define analytics summary and reporting model shapes for analytics pages and API clients.
 * Public contract: Exports analytics-facing frontend types consumed by pages and mapping helpers.
 */

export type AuthSummary = {
  actorName: string;
  actorRole: string;
  actorEmail: string;
  authMode: string;
};

export type MetricRow = {
  label: string;
  value: number;
};

export type ExportJobSummary = {
  id: string;
  requestedAt: string;
  type: string;
  format: string;
  status: string;
  runs: number;
  requestedBy: string;
  downloadUrl?: string;
};

export type FilterOption = {
  value: string;
  label: string;
};

export type ReportsFilterOptions = {
  dateRanges: FilterOption[];
  payors: string[];
  states: string[];
  lobs: string[];
  statuses: string[];
  regulatoryBodies: string[];
};

export type SubmissionStatusDatum = {
  id: string;
  name: string;
  value: number;
  color: string;
  textClass: string;
};

export type ComplianceDatum = {
  id: string;
  name: string;
  value: number;
};

export type MonthlyTrendDatum = {
  id: string;
  month: string;
  submitted: number;
  onTime: number;
  late: number;
};

export type RiskMetricDatum = {
  id: string;
  category: string;
  count: number;
};

export type RegulatoryBodyDatum = {
  id: string;
  name: string;
  submissions: number;
  color: string;
  badgeClass: string;
};

export type ExportRow = {
  submission_id: string;
  report_id: string;
  report_name: string;
  payor: string;
  state: string;
  lob: string;
  regulatory_body: string;
  workflow_state: string;
  status: string;
  lifecycle_flagged: string;
  lifecycle_flag_reason: string;
  due_to_state: string;
  submitted_date: string;
};

export type AnalyticsSummaryData = {
  auth: AuthSummary;
  operational: MetricRow[];
  compliance: MetricRow[];
  risk: MetricRow[];
  exportJobs: ExportJobSummary[];
};

export type ReportsAnalyticsData = {
  auth: AuthSummary;
  filterOptions: ReportsFilterOptions;
  reports: {
    submissionStatus: SubmissionStatusDatum[];
    compliance: ComplianceDatum[];
    monthlyTrend: MonthlyTrendDatum[];
    riskMetrics: RiskMetricDatum[];
    regulatoryBodies: RegulatoryBodyDatum[];
  };
  rows: ExportRow[];
};
