/**
 * Breadcrumbs: src > app > lib > analytics-models > summaryMappers
 * Purpose: Map analytics summary payloads into typed frontend models.
 * Public contract: Exports shared analytics summary mapper functions used by analytics API clients.
 */

import type {
  AnalyticsSummaryData,
  AuthSummary,
  ExportJobSummary,
  MetricRow,
} from "./types";
import {
  asNumber,
  asRecord,
  asRecordArray,
  asString,
} from "../rrlms-models/valueCoercion";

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
