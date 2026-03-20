/**
 * Breadcrumbs: src > app > lib > rrlms api > analyticsApi
 * Purpose: Keep analytics API calls grouped by the analytics feature boundary.
 * Public contract: Exports frontend helpers for analytics summary, report filters, and export creation.
 */

import { apiRequest } from "../api";
import {
  mapAnalyticsSummaryData,
  mapReportsAnalyticsData,
  type AnalyticsSummaryData,
  type ReportsAnalyticsData,
} from "../analyticsModels";
import { buildQuerySuffix, type JsonRecord } from "./shared";

export function fetchAnalytics() {
  return apiRequest<JsonRecord>("/api/analytics").then(mapAnalyticsSummaryData);
}

export function fetchReportAnalytics(query?: URLSearchParams): Promise<ReportsAnalyticsData> {
  return apiRequest<JsonRecord>(`/api/analytics/reports${buildQuerySuffix(query)}`).then(
    mapReportsAnalyticsData,
  );
}

export function createAnalyticsExport(payload: JsonRecord): Promise<{
  message: string;
  job: AnalyticsSummaryData["exportJobs"][number];
}> {
  return apiRequest<{
    message: string;
    job: AnalyticsSummaryData["exportJobs"][number];
  }>("/api/analytics/exports", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
