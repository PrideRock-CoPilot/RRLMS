/**
 * Breadcrumbs: src > app > pages > Reports
 * Purpose: Orchestrate the Reports route while delegating analytics rendering and filter UI to feature modules.
 * Public contract: Exports the route-level page component for the Reports feature.
 */
import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";

import { ReportsContent } from "../features/reports/ReportsContent";
import { ReportsFiltersPanel } from "../features/reports/ReportsFiltersPanel";
import { ReportsSidebar } from "../features/reports/ReportsSidebar";
import {
  countActiveFilters,
  toggleFilterSelection,
} from "../features/reports/reportUtils";
import {
  DEFAULT_REPORT,
  createInitialReportsFilters,
  type ReportExportFormat,
  type ReportsFilters,
  type ReportsMultiSelectKey,
} from "../features/reports/reportTypes";
import { useReportsAnalytics } from "../features/reports/useReportsAnalytics";
import { triggerUrlDownload } from "../lib/download";
import { createAnalyticsExport } from "../lib/rrlmsApi";

export function Reports() {
  const [selectedReport, setSelectedReport] = useState(DEFAULT_REPORT);
  const [showFilters, setShowFilters] = useState(true);
  const [filters, setFilters] = useState<ReportsFilters>(
    createInitialReportsFilters,
  );
  const [isExporting, setIsExporting] = useState(false);
  const [exportErrorMessage, setExportErrorMessage] = useState("");
  const { reportData, errorMessage, isLoading } = useReportsAnalytics(filters);
  const activeFilterCount = countActiveFilters(filters);

  function handleDateRangeChange(dateRange: string) {
    setFilters((current) => ({ ...current, dateRange }));
  }

  function handleToggleFilter(key: ReportsMultiSelectKey, value: string) {
    setFilters((current) => toggleFilterSelection(current, key, value));
  }

  function handleClearAllFilters() {
    setFilters(createInitialReportsFilters());
  }

  async function handleExport(format: ReportExportFormat) {
    setIsExporting(true);
    setExportErrorMessage("");
    try {
      const response = await createAnalyticsExport({
        report_type: selectedReport,
        format,
        date_range: filters.dateRange,
        payor: filters.payor,
        state: filters.state,
        lob: filters.lob,
        status: filters.status,
        regulatory_body: filters.regulatoryBody,
      });
      if (response.job.downloadUrl) {
        await triggerUrlDownload(response.job.downloadUrl);
      }
    } catch (error) {
      setExportErrorMessage(
        error instanceof Error ? error.message : "Unable to create export job.",
      );
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="flex min-h-full">
      <ReportsSidebar
        actorName={reportData.auth.actorName}
        actorRole={reportData.auth.actorRole}
        selectedReport={selectedReport}
        onSelect={setSelectedReport}
      />

      <div className="flex-1 overflow-y-auto bg-[color:var(--brand-surface)]">
        <div className="p-6">
          <div className="mb-4 flex justify-end">
            <button
              onClick={() => setShowFilters((value) => !value)}
              className={`flex items-center gap-2 rounded px-4 py-2 text-sm transition-colors ${
                showFilters
                  ? "bg-[var(--primary)] text-white hover:bg-[color:var(--brand-header-start)]"
                  : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              {showFilters ? "Hide Filters" : "Show Filters"}
              {activeFilterCount > 0 && (
                <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-[var(--primary)]">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          <ReportsContent
            selectedReport={selectedReport}
            reportData={reportData}
            isLoading={isLoading}
            errorMessage={exportErrorMessage || errorMessage}
            isExporting={isExporting}
            onExport={handleExport}
          />
        </div>
      </div>

      {showFilters && (
        <ReportsFiltersPanel
          activeFilterCount={activeFilterCount}
          filterOptions={reportData.filterOptions}
          filters={filters}
          onClearAll={handleClearAllFilters}
          onDateRangeChange={handleDateRangeChange}
          onToggleFilter={handleToggleFilter}
        />
      )}
    </div>
  );
}
