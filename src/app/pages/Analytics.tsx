/**
 * Breadcrumbs: src > app > pages > Analytics
 * Purpose: Orchestrate the Analytics page without burying domain logic in JSX.
 * Public contract: Exports the route-level page component for this feature.
 */
import { useCallback, useState } from "react";

import {
  MetricCardGridSkeleton,
  PageHeaderSkeleton,
  PagePanelSkeleton,
  TableSkeleton,
} from "../components/ui/skeleton";
import { triggerUrlDownload } from "../lib/download";
import type { AnalyticsSummaryData } from "../lib/analyticsModels";
import { createAnalyticsExport, fetchAnalytics } from "../lib/rrlmsApi";
import { useTrackedCachedResource } from "../lib/useTrackedCachedResource";

// Section: analytics page

const initialAnalyticsState: AnalyticsSummaryData = {
  auth: {
    actorName: "",
    actorRole: "",
    actorEmail: "",
    authMode: "",
  },
  operational: [],
  compliance: [],
  risk: [],
  exportJobs: [],
};

export function Analytics() {
  const [isExporting, setIsExporting] = useState(false);
  const loadAnalytics = useCallback(() => fetchAnalytics(), []);
  const resource = useTrackedCachedResource<AnalyticsSummaryData>({
    cacheKey: "analytics:summary",
    scenario: "analytics",
    label: "Loading analytics...",
    load: loadAnalytics,
  });
  const analytics = resource.data ?? initialAnalyticsState;
  const errorMessage = resource.errorMessage;

  async function handleExport(
    reportType: "operational" | "compliance" | "risk",
    format: "csv" | "xlsx" | "pdf",
  ) {
    setIsExporting(true);
    try {
      const response = await createAnalyticsExport({
        report_type: reportType,
        format,
      });
      if (response.job.downloadUrl) {
        await triggerUrlDownload(response.job.downloadUrl);
      }
      await resource.refresh({ preserveData: true });
    } catch (error) {
      resource.setErrorMessage(
        error instanceof Error ? error.message : "Unable to create export job.",
      );
    } finally {
      setIsExporting(false);
    }
  }

  async function handleDownload(path: string) {
    try {
      await triggerUrlDownload(path);
      resource.setErrorMessage("");
    } catch (error) {
      resource.setErrorMessage(error instanceof Error ? error.message : "Unable to download export.");
    }
  }

  if (resource.isLoading && !resource.hasData) {
    return (
      <div className="bg-[var(--secondary)] p-6">
        <PageHeaderSkeleton showBanner />
        <div className="mb-6 grid gap-6 xl:grid-cols-2">
          <PagePanelSkeleton lines={5} />
          <PagePanelSkeleton lines={5} />
        </div>
        <MetricCardGridSkeleton cards={4} />
        <TableSkeleton rows={6} columns={7} />
      </div>
    );
  }

  return (
    <div className="bg-[var(--secondary)] p-6">
      <div className="mb-6 rounded bg-white/60 px-4 py-3">
        <p className="text-sm text-gray-700">
          Authenticated as{" "}
          <span className="font-medium text-[var(--primary)]">
            {analytics.auth.actorName} ({analytics.auth.actorRole})
          </span>
          {analytics.auth.actorEmail ? ` • ${analytics.auth.actorEmail}` : ""}
        </p>
      </div>

      {errorMessage && (
        <div role="alert" className="mb-4 rounded bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <h2 className="mb-6 text-2xl font-semibold text-gray-800">
        Analytics (FR-7)
      </h2>

      <div className="mb-6 grid grid-cols-2 gap-6">
        {([
          ["Operational", analytics.operational, "operational"],
          ["Compliance", analytics.compliance, "compliance"],
        ] as const).map(([label, rows, reportType]) => (
          <div key={label} className="rounded-lg bg-white shadow">
            <div className="border-b border-gray-200 px-6 py-4">
              <h3 className="font-semibold text-gray-800">{label}</h3>
            </div>
            <div className="p-6">
              <div className="mb-4 space-y-3">
                {rows.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm text-gray-700">{item.label}</span>
                    <span className="text-sm font-semibold text-gray-800">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                {(["csv", "xlsx", "pdf"] as const).map((format) => (
                  <button
                    key={format}
                    type="button"
                    disabled={isExporting}
                    onClick={() => void handleExport(reportType, format)}
                    aria-label={`Export ${label} analytics as ${format.toUpperCase()}`}
                    className="rounded bg-[var(--primary)] px-4 py-2 text-sm text-white hover:bg-[color:var(--brand-header-start)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Export {format.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-6 rounded-lg bg-white shadow">
        <div className="border-b border-gray-200 px-6 py-4">
          <h3 className="font-semibold text-gray-800">Risk</h3>
        </div>
        <div className="p-6">
          <div className="mb-4 grid grid-cols-4 gap-4">
            {analytics.risk.map((item) => (
              <div key={item.label}>
                <span className="block text-sm text-gray-700">{item.label}</span>
                <span className="block text-2xl font-semibold text-gray-800">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            {(["csv", "xlsx", "pdf"] as const).map((format) => (
              <button
                key={format}
                type="button"
                disabled={isExporting}
                onClick={() => void handleExport("risk", format)}
                aria-label={`Export Risk analytics as ${format.toUpperCase()}`}
                className="rounded bg-[var(--primary)] px-4 py-2 text-sm text-white hover:bg-[color:var(--brand-header-start)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Export {format.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-white shadow">
        <div className="border-b border-gray-200 px-6 py-4">
          <h3 className="font-semibold text-gray-800">Export Job Center</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <caption className="sr-only">
              Analytics export jobs showing request time, report type, format, status, run count, requesting user, and download availability.
            </caption>
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-600">
                  Requested At
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-600">
                  Type
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-600">
                  Format
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-600">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-600">
                  Runs
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-600">
                  Requested By
                </th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {analytics.exportJobs.map((job) => (
                <tr
                  key={`${job.id}-${job.requestedAt}`}
                  className="hover:bg-gray-50"
                >
                  <th scope="row" className="px-4 py-3 text-left text-sm text-gray-700">
                    {job.requestedAt}
                  </th>
                  <td className="px-4 py-3 text-sm text-gray-700">{job.type}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {job.format}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className="rounded bg-green-100 px-2 py-1 text-xs text-green-800">
                      {job.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{job.runs}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {job.requestedBy}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {job.downloadUrl ? (
                      <button
                        type="button"
                        className="text-xs text-[var(--primary)] hover:text-[color:var(--brand-header-start)]"
                        onClick={() => void handleDownload(job.downloadUrl!)}
                        aria-label={`Download ${job.type} ${job.format} export requested at ${job.requestedAt}`}
                      >
                        Download
                      </button>
                    ) : (
                      <span className="text-xs text-gray-400">Unavailable</span>
                    )}
                  </td>
                </tr>
              ))}
              {analytics.exportJobs.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-8 text-center text-sm text-gray-500"
                  >
                    No export jobs have been created yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
