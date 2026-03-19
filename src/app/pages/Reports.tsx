import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Building2,
  Download,
  FileText,
  PieChart as PieChartIcon,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";

import { LoadingScreen } from "../components/ui/LoadingScreen";
import { triggerUrlDownload } from "../lib/download";
import type { ReportsAnalyticsData } from "../lib/analyticsModels";
import { createAnalyticsExport, fetchReportAnalytics } from "../lib/rrlmsApi";

type ReportType =
  | "submission-status"
  | "compliance-performance"
  | "monthly-trend"
  | "risk-metrics"
  | "regulatory-body";

type Filters = {
  dateRange: string;
  payor: string[];
  state: string[];
  lob: string[];
  status: string[];
  regulatoryBody: string[];
};

const REPORTS = [
  {
    id: "submission-status" as ReportType,
    name: "Submission Status Overview",
    icon: PieChartIcon,
  },
  {
    id: "compliance-performance" as ReportType,
    name: "Compliance Performance",
    icon: TrendingUp,
  },
  {
    id: "monthly-trend" as ReportType,
    name: "6-Month Submission Trend",
    icon: FileText,
  },
  {
    id: "risk-metrics" as ReportType,
    name: "Risk Metrics",
    icon: AlertTriangle,
  },
  {
    id: "regulatory-body" as ReportType,
    name: "Submissions by Regulatory Body",
    icon: Building2,
  },
] as const;

const initialData: ReportsAnalyticsData = {
  auth: {
    actorName: "",
    actorRole: "",
    actorEmail: "",
    authMode: "",
  },
  filterOptions: {
    dateRanges: [],
    payors: [],
    states: [],
    lobs: [],
    statuses: [],
    regulatoryBodies: [],
  },
  reports: {
    submissionStatus: [],
    compliance: [],
    monthlyTrend: [],
    riskMetrics: [],
    regulatoryBodies: [],
  },
  rows: [],
};

function buildAnalyticsQuery(filters: Filters) {
  const query = new URLSearchParams();
  query.set("dateRange", filters.dateRange);
  filters.payor.forEach((value) => query.append("payor", value));
  filters.state.forEach((value) => query.append("state", value));
  filters.lob.forEach((value) => query.append("lob", value));
  filters.status.forEach((value) => query.append("status", value));
  filters.regulatoryBody.forEach((value) => query.append("regulatoryBody", value));
  return query;
}

export function Reports() {
  const [selectedReport, setSelectedReport] =
    useState<ReportType>("submission-status");
  const [showFilters, setShowFilters] = useState(true);
  const [reportData, setReportData] = useState<ReportsAnalyticsData>(initialData);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [filters, setFilters] = useState<Filters>({
    dateRange: "last-6-months",
    payor: [],
    state: [],
    lob: [],
    status: [],
    regulatoryBody: [],
  });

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

  function toggleFilter(filterType: keyof Omit<Filters, "dateRange">, value: string) {
    setFilters((current) => {
      const values = current[filterType];
      return {
        ...current,
        [filterType]: values.includes(value)
          ? values.filter((item) => item !== value)
          : [...values, value],
      };
    });
  }

  function clearAllFilters() {
    setFilters({
      dateRange: "last-6-months",
      payor: [],
      state: [],
      lob: [],
      status: [],
      regulatoryBody: [],
    });
  }

  function getActiveFilterCount() {
    return Object.entries(filters).reduce((count, [key, value]) => {
      if (key === "dateRange") {
        return count;
      }
      return count + (Array.isArray(value) ? value.length : 0);
    }, 0);
  }

  const filterOptions = reportData.filterOptions;
  const submissionStatusData = reportData.reports.submissionStatus;
  const complianceData = reportData.reports.compliance;
  const monthlyTrendData = reportData.reports.monthlyTrend;
  const riskMetricsData = reportData.reports.riskMetrics;
  const regulatoryBodyData = reportData.reports.regulatoryBodies;

  const monthlyTotals = useMemo(
    () => ({
      submitted: monthlyTrendData.reduce((sum, item) => sum + item.submitted, 0),
      onTime: monthlyTrendData.reduce((sum, item) => sum + item.onTime, 0),
      late: monthlyTrendData.reduce((sum, item) => sum + item.late, 0),
    }),
    [monthlyTrendData],
  );

  async function handleExport(format: "pdf" | "xlsx" | "csv") {
    setIsExporting(true);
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
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to create export job.",
      );
    } finally {
      setIsExporting(false);
    }
  }

  function renderExportButtons() {
    return (
      <div className="flex gap-2">
        {(["pdf", "xlsx", "csv"] as const).map((format) => (
          <button
            key={format}
            onClick={() => void handleExport(format)}
            disabled={isExporting}
            className="flex items-center gap-2 rounded bg-[#2d8b5f] px-3 py-2 text-sm text-white hover:bg-[#3d9b6f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            {format.toUpperCase()}
          </button>
        ))}
      </div>
    );
  }

  function renderReport() {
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

    switch (selectedReport) {
      case "submission-status":
        return (
          <div className="rounded-lg bg-white shadow">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  Submission Status Overview
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  Current status distribution of all regulatory submissions
                </p>
              </div>
              {renderExportButtons()}
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={400}>
                <PieChart>
                  <Pie
                    data={submissionStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={120}
                    dataKey="value"
                  >
                    {submissionStatusData.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-6 grid grid-cols-4 gap-4">
                {submissionStatusData.map((item) => (
                  <div key={item.id} className="rounded bg-gray-50 p-3 text-center">
                    <div className={`text-2xl font-bold ${item.textClass}`}>
                      {item.value}
                    </div>
                    <div className="mt-1 text-sm text-gray-600">{item.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case "compliance-performance":
        return (
          <div className="rounded-lg bg-white shadow">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  Compliance Performance
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  Performance metrics for regulatory compliance
                </p>
              </div>
              {renderExportButtons()}
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={complianceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#2d8b5f" />
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-6 grid grid-cols-4 gap-4">
                {complianceData.map((item) => (
                  <div key={item.id} className="rounded bg-gray-50 p-3 text-center">
                    <div className="text-2xl font-bold text-[#2d8b5f]">
                      {item.value}
                    </div>
                    <div className="mt-1 text-sm text-gray-600">{item.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case "monthly-trend":
        return (
          <div className="rounded-lg bg-white shadow">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  6-Month Submission Trend
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  Historical submission trends over the past 6 months
                </p>
              </div>
              {renderExportButtons()}
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="submitted"
                    stroke="#2d8b5f"
                    strokeWidth={2}
                    name="Total Submitted"
                  />
                  <Line
                    type="monotone"
                    dataKey="onTime"
                    stroke="#10b981"
                    strokeWidth={2}
                    name="On-Time"
                  />
                  <Line
                    type="monotone"
                    dataKey="late"
                    stroke="#ef4444"
                    strokeWidth={2}
                    name="Late"
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="mt-6 rounded bg-gray-50 p-4">
                <h4 className="mb-3 font-semibold text-gray-800">
                  Summary Statistics
                </h4>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm text-gray-600">Total Submitted</div>
                    <div className="text-xl font-bold text-[#2d8b5f]">
                      {monthlyTotals.submitted}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">On-Time Rate</div>
                    <div className="text-xl font-bold text-green-600">
                      {monthlyTotals.submitted === 0
                        ? 0
                        : Math.round(
                            (monthlyTotals.onTime / monthlyTotals.submitted) * 100,
                          )}
                      %
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Late Submissions</div>
                    <div className="text-xl font-bold text-red-600">
                      {monthlyTotals.late}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "risk-metrics":
        return (
          <div className="rounded-lg bg-white shadow">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  Risk Metrics
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  Current risk indicators derived from live submission status
                </p>
              </div>
              {renderExportButtons()}
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={riskMetricsData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="category" type="category" width={170} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-6 rounded border border-red-200 bg-red-50 p-4">
                <h4 className="mb-3 flex items-center gap-2 font-semibold text-red-800">
                  <AlertTriangle className="h-5 w-5" />
                  High Risk Areas
                </h4>
                <div className="space-y-2">
                  {riskMetricsData
                    .filter((item) => item.count > 0)
                    .sort((left, right) => right.count - left.count)
                    .map((item) => (
                      <div key={item.id} className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">{item.category}</span>
                        <span className="rounded bg-red-200 px-2 py-1 text-xs font-semibold text-red-800">
                          {item.count} {item.count === 1 ? "item" : "items"}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        );

      case "regulatory-body":
        return (
          <div className="rounded-lg bg-white shadow">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  Submissions by Regulatory Body
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  Distribution of submissions across regulatory bodies
                </p>
              </div>
              {renderExportButtons()}
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={regulatoryBodyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="submissions" fill="#2d8b5f">
                    {regulatoryBodyData.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-6 rounded bg-gray-50 p-4">
                <h4 className="mb-3 font-semibold text-gray-800">
                  Regulatory Body Breakdown
                </h4>
                <div className="space-y-3">
                  {regulatoryBodyData.map((body) => {
                    const total = regulatoryBodyData.reduce(
                      (sum, item) => sum + item.submissions,
                      0,
                    );
                    return (
                      <div key={body.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`h-4 w-4 rounded ${body.badgeClass}`} />
                          <span className="text-sm font-medium text-gray-700">
                            {body.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-gray-600">
                            {body.submissions} submissions
                          </span>
                          <span className="text-sm text-gray-500">
                            {total === 0
                              ? 0
                              : Math.round((body.submissions / total) * 100)}
                            %
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
    }
  }

  return (
    <div className="flex min-h-full">
      <div className="flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-800">Reports</h2>
          <p className="mt-1 text-sm text-gray-600">Select a report to view</p>
          {reportData.auth.actorName && (
            <p className="mt-3 text-xs text-gray-500">
              {reportData.auth.actorName} ({reportData.auth.actorRole})
            </p>
          )}
        </div>
        <nav className="flex-1 overflow-y-auto p-4">
          <div className="space-y-1">
            {REPORTS.map((report) => {
              const Icon = report.icon;
              return (
                <button
                  key={report.id}
                  onClick={() => setSelectedReport(report.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left transition-colors ${
                    selectedReport === report.id
                      ? "bg-[#2d8b5f] text-white"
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

      <div className="flex-1 overflow-y-auto bg-[#e8f5f0]">
        <div className="p-6">
          <div className="mb-4 flex justify-end">
            <button
              onClick={() => setShowFilters((value) => !value)}
              className={`flex items-center gap-2 rounded px-4 py-2 text-sm transition-colors ${
                showFilters
                  ? "bg-[#2d8b5f] text-white hover:bg-[#3d9b6f]"
                  : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              {showFilters ? "Hide Filters" : "Show Filters"}
              {getActiveFilterCount() > 0 && (
                <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-[#2d8b5f]">
                  {getActiveFilterCount()}
                </span>
              )}
            </button>
          </div>

          {renderReport()}
        </div>
      </div>

      {showFilters && (
        <div className="flex w-80 flex-col border-l border-gray-200 bg-white">
          <div className="border-b border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">Filters</h3>
              <button
                onClick={clearAllFilters}
                className="text-sm font-medium text-[#2d8b5f] hover:text-[#3d9b6f]"
              >
                Clear All
              </button>
            </div>
            {getActiveFilterCount() > 0 && (
              <p className="mt-1 text-xs text-gray-600">
                {getActiveFilterCount()} filter
                {getActiveFilterCount() > 1 ? "s" : ""} active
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
                onChange={(event) =>
                  setFilters({ ...filters, dateRange: event.target.value })
                }
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                title="Select date range"
              >
                {filterOptions.dateRanges.map((range) => (
                  <option key={range.value} value={range.value}>
                    {range.label}
                  </option>
                ))}
              </select>
            </div>

            {([
              ["payor", "Payor", filterOptions.payors],
              ["state", "State", filterOptions.states],
              ["lob", "Line of Business", filterOptions.lobs],
              ["status", "Status", filterOptions.statuses],
              ["regulatoryBody", "Regulatory Body", filterOptions.regulatoryBodies],
            ] as const).map(([key, label, values]) => (
              <div key={key}>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  {label}
                </label>
                <div className="space-y-2">
                  {values.map((value) => (
                    <label key={value} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters[key].includes(value)}
                        onChange={() => toggleFilter(key, value)}
                        className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
                      />
                      <span className="ml-2 text-sm text-gray-700">{value}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {getActiveFilterCount() > 0 && (
            <div className="border-t border-gray-200 bg-gray-50 p-6">
              <h4 className="mb-3 text-sm font-semibold text-gray-800">
                Active Filters
              </h4>
              <div className="space-y-2">
                {(Object.entries(filters) as Array<
                  [keyof Filters, string | string[]]
                >).map(([key, value]) => {
                  if (key === "dateRange" || !Array.isArray(value) || value.length === 0) {
                    return null;
                  }

                  return (
                    <div key={key}>
                      <div className="mb-1 text-xs text-gray-600">{key}</div>
                      <div className="flex flex-wrap gap-1">
                        {value.map((item) => (
                          <span
                            key={item}
                            className="rounded bg-[#2d8b5f] px-2 py-1 text-xs text-white"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
