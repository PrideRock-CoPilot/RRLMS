/**
 * Breadcrumbs: src > app > features > report catalog > detail modal
 * Purpose: Render the read-only report definition and submission-history modal for the catalog page.
 * Public contract: Exports the detail modal used by the Report Catalog route.
 */

import { FileSpreadsheet, GitBranch, X } from "lucide-react";
import { Link } from "react-router";

import {
  displayWorkflowState,
  formatReportingPeriod,
  type CatalogReport,
  type SubmissionListItem,
} from "../../lib/rrlmsModels";
import { formatSubmissionStatus } from "./reportCatalogPageUtils";


// Section: detail modal

type ReportCatalogDetailModalProps = {
  report: CatalogReport | null;
  submissions: SubmissionListItem[];
  isHistoryLoading: boolean;
  onClose: () => void;
};

export function ReportCatalogDetailModal({
  report,
  submissions,
  isHistoryLoading,
  onClose,
}: ReportCatalogDetailModalProps) {
  if (!report) {
    return null;
  }

  const latestSubmission = submissions[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-6xl overflow-y-auto rounded-lg bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{report.report_name}</h2>
            <p className="text-sm text-gray-600">{report.id}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" title="Close dialog" aria-label="Close dialog">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="grid gap-6 p-6 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="rounded-lg border border-gray-200 p-5">
              <h3 className="mb-3 font-semibold text-gray-800">Definition Summary</h3>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-gray-500">Payor</dt>
                  <dd className="font-medium text-gray-800">{report.payor}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">State</dt>
                  <dd className="font-medium text-gray-800">{report.state}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">LOB</dt>
                  <dd className="font-medium text-gray-800">{report.lob}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Regulatory Body</dt>
                  <dd className="font-medium text-gray-800">{report.regulatory_body}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Frequency</dt>
                  <dd className="font-medium text-gray-800">{report.frequency}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Submission Channel</dt>
                  <dd className="font-medium text-gray-800">{report.submission_channel}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-gray-500">Description</dt>
                  <dd className="font-medium text-gray-800">{report.description || "-"}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-lg border border-gray-200 p-5">
              <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
                <FileSpreadsheet className="h-4 w-4 text-[var(--primary)]" />
                Formats and Layout
              </h3>
              <div className="space-y-2 text-sm text-gray-700">
                <div>Formats: {report.report_formats.join(", ") || "-"}</div>
                <div>Layout Version: {report.layout_version || "-"}</div>
                <div>SLA Profile: {report.sla_profile_id || "-"}</div>
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 p-5">
              <h3 className="mb-3 font-semibold text-gray-800">Active Query</h3>
              <pre className="overflow-x-auto rounded bg-gray-900 p-4 text-xs text-green-200">
                {report.queries || "No active SQL query configured."}
              </pre>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-lg border border-gray-200 p-5">
              <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
                <GitBranch className="h-4 w-4 text-[var(--primary)]" />
                Approval Workflow
              </h3>
              <div className="space-y-3">
                {report.workflow_steps
                  .filter((step) => step.step_type === "APPROVAL")
                  .map((step) => (
                    <div
                      key={`${report.id}-${step.step_order}`}
                      className="rounded bg-gray-50 p-3 text-sm"
                    >
                      <div className="font-medium text-gray-800">
                        Step {step.step_order}: {step.step_name}
                      </div>
                      <div className="text-gray-600">
                        {step.assignee_role} • {step.assignee_name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {step.approval_mode} mode • {step.group_label || "Default group"}
                      </div>
                    </div>
                  ))}
                {report.workflow_steps.filter((step) => step.step_type === "APPROVAL").length === 0 ? (
                  <div className="rounded bg-gray-50 p-3 text-sm text-gray-500">
                    No approval workflow steps are configured for this report.
                  </div>
                ) : null}
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold text-gray-800">Submission History</h3>
                <Link
                  to={`/submission-queue?report_definition_id=${report.id}`}
                  className="text-sm font-medium text-[var(--primary)] hover:text-[color:var(--brand-header-start)]"
                >
                  Open Queue View
                </Link>
              </div>

              {latestSubmission ? (
                <div className="mb-4 rounded-lg bg-[#f3faf7] p-4 text-sm">
                  <div className="font-semibold text-gray-800">Latest Active Workflow</div>
                  <div className="mt-2 text-gray-700">
                    {latestSubmission.submission_id} •{" "}
                    {latestSubmission.current_step_name || displayWorkflowState(latestSubmission.workflow_state)}
                  </div>
                  <div className="mt-1 text-xs text-gray-500">
                    Owner: {latestSubmission.current_owner_name || latestSubmission.assigned_analyst} • Next due:{" "}
                    {latestSubmission.next_due_at ?? latestSubmission.due_to_state}
                  </div>
                </div>
              ) : null}

              {isHistoryLoading ? (
                <div className="rounded bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
                  Loading submission history...
                </div>
              ) : submissions.length === 0 ? (
                <div className="rounded bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
                  No submissions have been created for this report yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-gray-200 text-xs uppercase text-gray-500">
                      <tr>
                        <th className="px-3 py-2 text-left">Submission</th>
                        <th className="px-3 py-2 text-left">Period</th>
                        <th className="px-3 py-2 text-left">Due</th>
                        <th className="px-3 py-2 text-left">Status</th>
                        <th className="px-3 py-2 text-left">Workflow</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {submissions.map((submission) => (
                        <tr key={submission.id}>
                          <td className="px-3 py-3">
                            <Link to={`/submission/${submission.id}`} className="font-medium text-blue-700 hover:text-blue-900">
                              {submission.submission_id}
                            </Link>
                          </td>
                          <td className="px-3 py-3 text-gray-700">{formatReportingPeriod(submission)}</td>
                          <td className="px-3 py-3 text-gray-700">{submission.due_to_state}</td>
                          <td className="px-3 py-3 text-gray-700">{formatSubmissionStatus(submission)}</td>
                          <td className="px-3 py-3 text-gray-700">{displayWorkflowState(submission.workflow_state)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
