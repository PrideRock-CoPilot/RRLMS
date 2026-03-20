/**
 * Breadcrumbs: src > app > features > reports > reportTypes
 * Purpose: Define the report-page selection and filter models used by the Reports route and feature modules.
 * Public contract: Exports report-page types, defaults, and filter metadata for the Reports feature.
 */
import type {
  ReportsAnalyticsData,
  ReportsFilterOptions,
} from "../../lib/analyticsModels";

export type ReportType =
  | "submission-status"
  | "compliance-performance"
  | "monthly-trend"
  | "risk-metrics"
  | "regulatory-body";

export type ReportExportFormat = "pdf" | "xlsx" | "csv";

export type ReportsFilters = {
  dateRange: string;
  payor: string[];
  state: string[];
  lob: string[];
  status: string[];
  regulatoryBody: string[];
};

export type ReportsMultiSelectKey = Exclude<keyof ReportsFilters, "dateRange">;

export type ReportsFilterSection = {
  key: ReportsMultiSelectKey;
  label: string;
  optionKey: keyof ReportsFilterOptions;
};

export const DEFAULT_REPORT: ReportType = "submission-status";

export const REPORT_FILTER_SECTIONS: ReportsFilterSection[] = [
  { key: "payor", label: "Payor", optionKey: "payors" },
  { key: "state", label: "State", optionKey: "states" },
  { key: "lob", label: "Line of Business", optionKey: "lobs" },
  { key: "status", label: "Status", optionKey: "statuses" },
  {
    key: "regulatoryBody",
    label: "Regulatory Body",
    optionKey: "regulatoryBodies",
  },
];

export function createInitialReportsFilters(): ReportsFilters {
  return {
    dateRange: "last-6-months",
    payor: [],
    state: [],
    lob: [],
    status: [],
    regulatoryBody: [],
  };
}

export function createInitialReportsData(): ReportsAnalyticsData {
  return {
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
}
