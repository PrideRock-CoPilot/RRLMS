/**
 * Breadcrumbs: src > app > lib > analytics-models > reportsMappers
 * Purpose: Map analytics report payloads into typed charts, filters, and export rows.
 * Public contract: Exports the report analytics mapper used by reporting screens and analytics APIs.
 */

import type {
  ComplianceDatum,
  ExportRow,
  FilterOption,
  MonthlyTrendDatum,
  RegulatoryBodyDatum,
  ReportsAnalyticsData,
  ReportsFilterOptions,
  RiskMetricDatum,
  SubmissionStatusDatum,
} from "./types";
import { mapAuthSummary } from "./summaryMappers";
import {
  asNumber,
  asRecord,
  asRecordArray,
  asString,
  asStringArray,
} from "../rrlms-models/valueCoercion";

function mapFilterOption(value: unknown): FilterOption {
  const record = asRecord(value) ?? {};
  return {
    value: asString(record.value),
    label: asString(record.label),
  };
}

function mapFilterOptions(value: unknown): ReportsFilterOptions {
  const record = asRecord(value) ?? {};
  return {
    dateRanges: asRecordArray(record.dateRanges).map(mapFilterOption),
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
