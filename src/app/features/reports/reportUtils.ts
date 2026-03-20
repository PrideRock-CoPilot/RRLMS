/**
 * Breadcrumbs: src > app > features > reports > reportUtils
 * Purpose: Hold reusable filter and analytics helpers for the Reports page feature.
 * Public contract: Exports pure helper functions used by Reports route orchestration and child views.
 */
import type { MonthlyTrendDatum } from "../../lib/analyticsModels";
import type { ReportsFilters, ReportsMultiSelectKey } from "./reportTypes";

export function buildAnalyticsQuery(filters: ReportsFilters): URLSearchParams {
  const query = new URLSearchParams();
  query.set("dateRange", filters.dateRange);
  filters.payor.forEach((value) => query.append("payor", value));
  filters.state.forEach((value) => query.append("state", value));
  filters.lob.forEach((value) => query.append("lob", value));
  filters.status.forEach((value) => query.append("status", value));
  filters.regulatoryBody.forEach((value) =>
    query.append("regulatoryBody", value),
  );
  return query;
}

export function countActiveFilters(filters: ReportsFilters): number {
  return Object.values(filters).reduce((count, value) => {
    if (!Array.isArray(value)) {
      return count;
    }
    return count + value.length;
  }, 0);
}

export function toggleFilterSelection(
  filters: ReportsFilters,
  key: ReportsMultiSelectKey,
  value: string,
): ReportsFilters {
  const selectedValues = filters[key];
  return {
    ...filters,
    [key]: selectedValues.includes(value)
      ? selectedValues.filter((item) => item !== value)
      : [...selectedValues, value],
  };
}

export function summarizeMonthlyTrend(monthlyTrend: MonthlyTrendDatum[]) {
  return monthlyTrend.reduce(
    (summary, item) => ({
      submitted: summary.submitted + item.submitted,
      onTime: summary.onTime + item.onTime,
      late: summary.late + item.late,
    }),
    { submitted: 0, onTime: 0, late: 0 },
  );
}
