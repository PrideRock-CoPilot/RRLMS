export type JsonRecord = Record<string, unknown>;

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

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asRecord(value: unknown): JsonRecord | undefined {
  return isRecord(value) ? value : undefined;
}

function asRecordArray(value: unknown): JsonRecord[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function asString(value: unknown, fallback = ""): string {
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.map((entry) => asString(entry)).filter(Boolean);
}

export function mapAuthSummary(value: unknown): AuthSummary {
  const record = asRecord(value) ?? {};
  return {
    actorName: asString(record.actor_name),
    actorRole: asString(record.actor_role),
    actorEmail: asString(record.actor_email),
    authMode: asString(record.auth_mode),
  };
}

function mapMetricRow(value: unknown): MetricRow {
  const record = asRecord(value) ?? {};
  return {
    label: asString(record.label),
    value: asNumber(record.value),
  };
}

function mapExportJobSummary(value: unknown): ExportJobSummary {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    requestedAt: asString(record.requestedAt),
    type: asString(record.type),
    format: asString(record.format),
    status: asString(record.status),
    runs: asNumber(record.runs),
    requestedBy: asString(record.requestedBy),
    downloadUrl: asString(record.downloadUrl) || undefined,
  };
}

function mapFilterOptions(value: unknown): ReportsFilterOptions {
  const record = asRecord(value) ?? {};
  return {
    dateRanges: asRecordArray(record.dateRanges).map((entry) => ({
      value: asString(entry.value),
      label: asString(entry.label),
    })),
    payors: asStringArray(record.payors),
    states: asStringArray(record.states),
    lobs: asStringArray(record.lobs),
    statuses: asStringArray(record.statuses),
    regulatoryBodies: asStringArray(record.regulatoryBodies),
  };
}

function mapSubmissionStatusDatum(value: unknown): SubmissionStatusDatum {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    name: asString(record.name),
    value: asNumber(record.value),
    color: asString(record.color),
    textClass: asString(record.textClass),
  };
}

function mapComplianceDatum(value: unknown): ComplianceDatum {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    name: asString(record.name),
    value: asNumber(record.value),
  };
}

function mapMonthlyTrendDatum(value: unknown): MonthlyTrendDatum {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    month: asString(record.month),
    submitted: asNumber(record.submitted),
    onTime: asNumber(record.onTime),
    late: asNumber(record.late),
  };
}

function mapRiskMetricDatum(value: unknown): RiskMetricDatum {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    category: asString(record.category),
    count: asNumber(record.count),
  };
}

function mapRegulatoryBodyDatum(value: unknown): RegulatoryBodyDatum {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    name: asString(record.name),
    submissions: asNumber(record.submissions),
    color: asString(record.color),
    badgeClass: asString(record.badgeClass),
  };
}

function mapExportRow(value: unknown): ExportRow {
  const record = asRecord(value) ?? {};
  return {
    submission_id: asString(record.submission_id),
    report_id: asString(record.report_id),
    report_name: asString(record.report_name),
    payor: asString(record.payor),
    state: asString(record.state),
    lob: asString(record.lob),
    regulatory_body: asString(record.regulatory_body),
    workflow_state: asString(record.workflow_state),
    status: asString(record.status),
    lifecycle_flagged: asString(record.lifecycle_flagged),
    lifecycle_flag_reason: asString(record.lifecycle_flag_reason),
    due_to_state: asString(record.due_to_state),
    submitted_date: asString(record.submitted_date),
  };
}

export function mapAnalyticsSummaryData(value: unknown): AnalyticsSummaryData {
  const record = asRecord(value) ?? {};
  return {
    auth: mapAuthSummary(record.auth),
    operational: asRecordArray(record.operational).map(mapMetricRow),
    compliance: asRecordArray(record.compliance).map(mapMetricRow),
    risk: asRecordArray(record.risk).map(mapMetricRow),
    exportJobs: asRecordArray(record.exportJobs).map(mapExportJobSummary),
  };
}

export function mapReportsAnalyticsData(value: unknown): ReportsAnalyticsData {
  const record = asRecord(value) ?? {};
  const reportsRecord = asRecord(record.reports) ?? {};
  return {
    auth: mapAuthSummary(record.auth),
    filterOptions: mapFilterOptions(record.filterOptions),
    reports: {
      submissionStatus: asRecordArray(reportsRecord.submissionStatus).map(
        mapSubmissionStatusDatum,
      ),
      compliance: asRecordArray(reportsRecord.compliance).map(mapComplianceDatum),
      monthlyTrend: asRecordArray(reportsRecord.monthlyTrend).map(
        mapMonthlyTrendDatum,
      ),
      riskMetrics: asRecordArray(reportsRecord.riskMetrics).map(mapRiskMetricDatum),
      regulatoryBodies: asRecordArray(reportsRecord.regulatoryBodies).map(
        mapRegulatoryBodyDatum,
      ),
    },
    rows: asRecordArray(record.rows).map(mapExportRow),
  };
}
