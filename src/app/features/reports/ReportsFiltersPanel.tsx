/**
 * Breadcrumbs: src > app > features > reports > ReportsFiltersPanel
 * Purpose: Render the Reports filter controls and active-filter summary in a dedicated feature component.
 * Public contract: Exports the right-rail filter panel used by the route-level Reports page.
 */
import type { ReportsFilterOptions } from "../../lib/analyticsModels";
import {
  REPORT_FILTER_SECTIONS,
  type ReportsFilters,
  type ReportsMultiSelectKey,
} from "./reportTypes";

type ReportsFiltersPanelProps = {
  activeFilterCount: number;
  filterOptions: ReportsFilterOptions;
  filters: ReportsFilters;
  onClearAll: () => void;
  onDateRangeChange: (value: string) => void;
  onToggleFilter: (key: ReportsMultiSelectKey, value: string) => void;
};

export function ReportsFiltersPanel({
  activeFilterCount,
  filterOptions,
  filters,
  onClearAll,
  onDateRangeChange,
  onToggleFilter,
}: ReportsFiltersPanelProps) {
  return (
    <div className="flex w-80 flex-col border-l border-gray-200 bg-white">
      <div className="border-b border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-800">Filters</h3>
          <button
            onClick={onClearAll}
            className="text-sm font-medium text-[var(--primary)] hover:text-[color:var(--brand-header-start)]"
          >
            Clear All
          </button>
        </div>
        {activeFilterCount > 0 && (
          <p className="mt-1 text-xs text-gray-600">
            {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""} active
          </p>
        )}
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto p-6">
        <div>
          <label
            htmlFor="reports-date-range"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Date Range
          </label>
          <select
            id="reports-date-range"
            value={filters.dateRange}
            onChange={(event) => onDateRangeChange(event.target.value)}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            title="Select date range"
          >
            {filterOptions.dateRanges.map((range) => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </div>

        {REPORT_FILTER_SECTIONS.map(({ key, label, optionKey }) => (
          <div key={key}>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              {label}
            </label>
            <div className="space-y-2">
              {filterOptions[optionKey].map((value) => (
                <label key={value} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters[key].includes(value)}
                    onChange={() => onToggleFilter(key, value)}
                    className="rounded border-gray-300 text-[var(--primary)] focus:ring-[var(--ring)]"
                  />
                  <span className="ml-2 text-sm text-gray-700">{value}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      {activeFilterCount > 0 && (
        <div className="border-t border-gray-200 bg-gray-50 p-6">
          <h4 className="mb-3 text-sm font-semibold text-gray-800">
            Active Filters
          </h4>
          <div className="space-y-2">
            {REPORT_FILTER_SECTIONS.filter(
              ({ key }) => filters[key].length > 0,
            ).map(({ key, label }) => (
              <div key={key}>
                <div className="mb-1 text-xs text-gray-600">{label}</div>
                <div className="flex flex-wrap gap-1">
                  {filters[key].map((item) => (
                    <span
                      key={item}
                      className="rounded bg-[var(--primary)] px-2 py-1 text-xs text-white"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
