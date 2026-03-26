/**
 * Breadcrumbs: src > app > features > reports > ReportsSidebar
 * Purpose: Render the report navigation rail and actor context for the Reports route.
 * Public contract: Exports the sidebar component used by the route-level Reports page.
 */
import {
  AlertTriangle,
  Building2,
  FileText,
  PieChart as PieChartIcon,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

import type { ReportType } from "./reportTypes";

type ReportsSidebarProps = {
  actorName: string;
  actorRole: string;
  selectedReport: ReportType;
  onSelect: (report: ReportType) => void;
};

type ReportNavigationItem = {
  id: ReportType;
  name: string;
  icon: LucideIcon;
};

const REPORT_NAVIGATION_ITEMS: ReportNavigationItem[] = [
  {
    id: "submission-status",
    name: "Submission Status Overview",
    icon: PieChartIcon,
  },
  {
    id: "compliance-performance",
    name: "Compliance Performance",
    icon: TrendingUp,
  },
  {
    id: "monthly-trend",
    name: "6-Month Submission Trend",
    icon: FileText,
  },
  {
    id: "risk-metrics",
    name: "Risk Metrics",
    icon: AlertTriangle,
  },
  {
    id: "regulatory-body",
    name: "Submissions by Regulatory Body",
    icon: Building2,
  },
];

export function ReportsSidebar({
  actorName,
  actorRole,
  selectedReport,
  onSelect,
}: ReportsSidebarProps) {
  return (
    <div className="flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white">
      <div className="border-b border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-800">Reports</h2>
        <p className="mt-1 text-sm text-gray-600">Select a report to view</p>
        {actorName && (
          <p className="mt-3 text-xs text-gray-500">
            {actorName} ({actorRole})
          </p>
        )}
      </div>
      <nav className="flex-1 overflow-y-auto p-4">
        <div className="space-y-1">
          {REPORT_NAVIGATION_ITEMS.map((report) => {
            const Icon = report.icon;
            return (
              <button
                key={report.id}
                onClick={() => onSelect(report.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left transition-colors ${
                  selectedReport === report.id
                    ? "bg-[var(--primary)] text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="text-sm font-medium">{report.name}</span>
              </button>
            );
          })}
        </div>
      </nav>
      <div className="border-t border-gray-200 p-4">
        <div className="rounded bg-gray-50 p-3">
          <p className="text-xs text-gray-600">
            Powered by backend-generated analytics and export jobs
          </p>
        </div>
      </div>
    </div>
  );
}
