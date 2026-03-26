/**
 * Breadcrumbs: src > app > features > report catalog > table
 * Purpose: Render the Report Catalog list table separately from the route-level page orchestration.
 * Public contract: Exports the catalog table used by the Report Catalog page.
 */

import { Edit, Eye, Power } from "lucide-react";

import { TableSkeleton } from "../../components/ui/skeleton";
import type { CatalogReport } from "../../lib/rrlmsModels";


// Section: list table

type ReportCatalogTableProps = {
  reports: CatalogReport[];
  isLoading: boolean;
  canManageReports: boolean;
  canStartSubmission: boolean;
  onEdit: (report: CatalogReport) => void;
  onViewDetails: (report: CatalogReport) => void;
  onActivation: (report: CatalogReport, active: boolean) => Promise<void>;
  onStartSubmission: (report: CatalogReport) => void;
};

export function ReportCatalogTable({
  reports,
  isLoading,
  canManageReports,
  canStartSubmission,
  onEdit,
  onViewDetails,
  onActivation,
  onStartSubmission,
}: ReportCatalogTableProps) {
  return (
    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full">
          <caption className="sr-only">
            Report catalog entries with filing scope, frequency, supported formats, layout version, status, and available actions.
          </caption>
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Report</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Scope</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Frequency</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Formats</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Layout</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
              <th scope="col" className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="px-6 py-2">
                  <TableSkeleton rows={6} columns={7} />
                </td>
              </tr>
            ) : reports.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                  No report definitions found.
                </td>
              </tr>
            ) : (
              reports.map((report) => (
                <tr
                  key={report.id}
                  data-testid={`catalog-report-row-${report.id}`}
                  className="hover:bg-gray-50"
                >
                  <th scope="row" className="px-4 py-4 text-left">
                    <div className="text-sm font-semibold text-gray-900">{report.report_name}</div>
                    <div className="text-xs text-gray-500">{report.id}</div>
                  </th>
                  <td className="px-4 py-4 text-sm text-gray-700">
                    {report.payor} • {report.state} • {report.lob}
                    <div className="text-xs text-gray-500">{report.regulatory_body}</div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">
                    {report.frequency}
                    <div className="text-xs text-gray-500">Due day: {report.due_day ?? "As configured"}</div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">{report.report_formats.join(", ") || "-"}</td>
                  <td className="px-4 py-4 text-sm text-gray-700">{report.layout_version || "-"}</td>
                  <td className="px-4 py-4 text-sm">
                    <span
                      className={`rounded px-2 py-1 text-xs font-medium ${
                        report.is_active === 1 ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {report.is_active === 1 ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right text-sm">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => onViewDetails(report)}
                        data-testid={`catalog-view-details-${report.id}`}
                        className="rounded bg-gray-100 p-2 text-gray-700 hover:bg-gray-200"
                        title="View details"
                        aria-label={`View details for ${report.report_name}`}
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {canManageReports ? (
                        <button
                          onClick={() => onEdit(report)}
                          data-testid={`catalog-edit-${report.id}`}
                          className="rounded bg-blue-100 p-2 text-blue-700 hover:bg-blue-200"
                          title="Edit report"
                          aria-label={`Edit ${report.report_name}`}
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                      ) : null}
                      {canManageReports ? (
                        <button
                          onClick={() => void onActivation(report, report.is_active !== 1)}
                          data-testid={
                            report.is_active === 1
                              ? `catalog-deactivate-${report.id}`
                              : `catalog-reactivate-${report.id}`
                          }
                          className={`rounded p-2 ${
                            report.is_active === 1
                              ? "bg-red-100 text-red-700 hover:bg-red-200"
                              : "bg-green-100 text-green-700 hover:bg-green-200"
                          }`}
                          title={report.is_active === 1 ? "Deactivate report" : "Reactivate report"}
                          aria-label={report.is_active === 1 ? `Deactivate ${report.report_name}` : `Reactivate ${report.report_name}`}
                        >
                          <Power className="h-4 w-4" />
                        </button>
                      ) : null}
                      {canStartSubmission && report.is_active === 1 ? (
                        <button
                          onClick={() => onStartSubmission(report)}
                          data-testid={`catalog-start-submission-${report.id}`}
                          className="rounded bg-[var(--primary)] px-3 py-2 text-xs font-medium text-white hover:bg-[color:var(--brand-header-start)]"
                        >
                          Start Submission
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
