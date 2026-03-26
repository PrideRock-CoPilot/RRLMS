/**
 * Breadcrumbs: src > app > features > reports > useReportsAnalytics
 * Purpose: Fetch analytics payloads for the Reports page based on the active filter state.
 * Public contract: Exports the Reports analytics hook used by the route-level Reports page.
 */
import { useCallback } from "react";

import type { ReportsAnalyticsData } from "../../lib/analyticsModels";
import { fetchReportAnalytics } from "../../lib/rrlmsApi";
import { buildAnalyticsQuery } from "./reportUtils";
import { createInitialReportsData, type ReportsFilters } from "./reportTypes";
import { useTrackedCachedResource } from "../../lib/useTrackedCachedResource";

type ReportsAnalyticsState = {
  reportData: ReportsAnalyticsData;
  errorMessage: string;
  isLoading: boolean;
  isRefreshing: boolean;
};

export function useReportsAnalytics(
  filters: ReportsFilters,
): ReportsAnalyticsState {
  const query = buildAnalyticsQuery(filters);
  const queryKey = query.toString();
  const loadReportAnalytics = useCallback(
    () => fetchReportAnalytics(query),
    [queryKey],
  );
  const resource = useTrackedCachedResource<ReportsAnalyticsData>({
    cacheKey: `reports:${queryKey}`,
    scenario: "analytics",
    label: "Loading report data...",
    load: loadReportAnalytics,
    deps: [queryKey],
  });

  return {
    reportData: resource.data ?? createInitialReportsData(),
    errorMessage: resource.errorMessage,
    isLoading: resource.isLoading,
    isRefreshing: resource.isRefreshing,
  };
}
