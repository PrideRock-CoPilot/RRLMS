/**
 * Breadcrumbs: src > app > features > reports > ReportsContent
 * Purpose: Switch between report-specific analytics panels while keeping route-level JSX small.
 * Public contract: Exports the primary report-content renderer used by the route-level Reports page.
 */
import { Download } from "lucide-react";

import { LoadingScreen } from "../../components/ui/LoadingScreen";
import type { ReportsAnalyticsData } from "../../lib/analyticsModels";
import {
  CompliancePerformancePanel,
  MonthlyTrendPanel,
  SubmissionStatusPanel,
} from "./ReportsOverviewPanels";
import { RegulatoryBodiesPanel, RiskMetricsPanel } from "./ReportsRiskPanels";
import type { ReportExportFormat, ReportType } from "./reportTypes";

type ReportsContentProps = {
  selectedReport: ReportType;
  reportData: ReportsAnalyticsData;
  isLoading: boolean;
  errorMessage: string;
  isExporting: boolean;
  onExport: (format: ReportExportFormat) => Promise<void> | void;
};

export function ReportsContent({
  selectedReport,
  reportData,
  isLoading,
  errorMessage,
  isExporting,
  onExport,
}: ReportsContentProps) {
  if (isLoading) {
    return <LoadingScreen message="Loading report data..." minHeight="400px" />;
  }

  if (errorMessage) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-700 shadow">
        {errorMessage}
      </div>
    );
  }

  const exportActions = (
    <div className="flex gap-2">
      {(["pdf", "xlsx", "csv"] as const).map((format) => (
        <button
          key={format}
          onClick={() => void onExport(format)}
          disabled={isExporting}
          className="flex items-center gap-2 rounded bg-[#2d8b5f] px-3 py-2 text-sm text-white hover:bg-[#3d9b6f] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          {format.toUpperCase()}
        </button>
      ))}
    </div>
  );

  switch (selectedReport) {
    case "submission-status":
      return (
        <SubmissionStatusPanel
          actions={exportActions}
          data={reportData.reports.submissionStatus}
        />
      );
    case "compliance-performance":
      return (
        <CompliancePerformancePanel
          actions={exportActions}
          data={reportData.reports.compliance}
        />
      );
    case "monthly-trend":
      return (
        <MonthlyTrendPanel
          actions={exportActions}
          data={reportData.reports.monthlyTrend}
        />
      );
    case "risk-metrics":
      return (
        <RiskMetricsPanel
          actions={exportActions}
          data={reportData.reports.riskMetrics}
        />
      );
    case "regulatory-body":
      return (
        <RegulatoryBodiesPanel
          actions={exportActions}
          data={reportData.reports.regulatoryBodies}
        />
      );
  }

  return null;
}
