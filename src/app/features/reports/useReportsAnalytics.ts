/**
 * Breadcrumbs: src > app > features > reports > useReportsAnalytics
 * Purpose: Fetch analytics payloads for the Reports page based on the active filter state.
 * Public contract: Exports the Reports analytics hook used by the route-level Reports page.
 */
import { useEffect, useState } from "react";

import type { ReportsAnalyticsData } from "../../lib/analyticsModels";
import { fetchReportAnalytics } from "../../lib/rrlmsApi";
import { buildAnalyticsQuery } from "./reportUtils";
import { createInitialReportsData, type ReportsFilters } from "./reportTypes";

type ReportsAnalyticsState = {
  reportData: ReportsAnalyticsData;
  errorMessage: string;
  isLoading: boolean;
};

export function useReportsAnalytics(
  filters: ReportsFilters,
): ReportsAnalyticsState {
  const [reportData, setReportData] = useState<ReportsAnalyticsData>(
    createInitialReportsData,
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    fetchReportAnalytics(buildAnalyticsQuery(filters))
      .then((data) => {
        if (!isMounted) {
          return;
        }
        setReportData(data);
        setErrorMessage("");
      })
      .catch((error: Error) => {
        if (!isMounted) {
          return;
        }
        setErrorMessage(error.message);
      })
      .finally(() => {
        if (!isMounted) {
          return;
        }
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [filters]);

  return {
    reportData,
    errorMessage,
    isLoading,
  };
}
