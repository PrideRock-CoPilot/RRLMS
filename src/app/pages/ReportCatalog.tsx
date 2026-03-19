import { useEffect, useMemo, useState } from "react";
import {
  Edit,
  Eye,
  FileSpreadsheet,
  GitBranch,
  Plus,
  Power,
  Search,
  Send,
  X,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router";

import { TableSkeleton } from "../components/ui/skeleton";
import { hasMinimumRole, useCurrentAccess } from "../lib/accessPolicy";
import {
  fetchCatalog,
  fetchSubmissions,
  setCatalogEntryActive,
  startSubmission,
} from "../lib/rrlmsApi";
import {
  displayWorkflowState,
  formatReportingPeriod,
  type CatalogReport,
  type SubmissionListItem,
} from "../lib/rrlmsModels";
import { formatSlaStatus, getSubmissionOverallSlaStatus } from "../lib/submissionSla";

type SubmissionFormState = {
  period_start: string;
  period_end: string;
  report_format: string;
  submission_date: string;
  comments: string;
  artifact_url: string;
};

function todayIso() {
  return new Date().toISOString().split("T")[0];
}

function formatStatus(submission: SubmissionListItem) {
  return formatSlaStatus(getSubmissionOverallSlaStatus(submission));
}

export function ReportCatalog() {
  const currentAccess = useCurrentAccess();
  const navigate = useNavigate();
  const location = useLocation();
  const initialNotice = (location.state as { successMessage?: string } | null)?.successMessage ?? "";
  const canManageReports = hasMinimumRole(currentAccess?.actor.actorRole ?? "", "ADMIN");
  const canStartSubmission = hasMinimumRole(currentAccess?.actor.actorRole ?? "", "ANALYST");

  const [reports, setReports] = useState<CatalogReport[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState(initialNotice);

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showSubmissionModal, setShowSubmissionModal] = useState(false);
  const [viewingReport, setViewingReport] = useState<CatalogReport | null>(null);
  const [submittingReport, setSubmittingReport] = useState<CatalogReport | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [submissionFormData, setSubmissionFormData] = useState<SubmissionFormState>({
    period_start: todayIso(),
    period_end: todayIso(),
    report_format: "",
    submission_date: todayIso(),
    comments: "",
    artifact_url: "",
  });

  async function loadData() {
    setIsLoading(true);
    try {
      const [catalogData, submissionData] = await Promise.all([
        fetchCatalog(),
        fetchSubmissions(),
      ]);
      setReports(catalogData);
      setSubmissions(submissionData);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to load report catalog.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  useEffect(() => {
    if (!initialNotice) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setNotice("");
      navigate(location.pathname, { replace: true });
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [initialNotice, location.pathname, navigate]);

  const filteredReports = useMemo(
    () =>
      reports.filter((report) => {
        const matchesSearch =
          report.report_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          report.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          report.payor.toLowerCase().includes(searchTerm.toLowerCase()) ||
          report.state.toLowerCase().includes(searchTerm.toLowerCase()) ||
          report.regulatory_body.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesActive = showInactive || report.is_active === 1;
        return matchesSearch && matchesActive;
      }),
    [reports, searchTerm, showInactive],
  );

  const activeCount = reports.filter((report) => report.is_active === 1).length;
  const inactiveCount = reports.filter((report) => report.is_active === 0).length;

  function getReportSubmissions(reportId: string) {
    return submissions
      .filter((submission) => submission.report_id === reportId)
      .sort((left, right) => right.due_to_state.localeCompare(left.due_to_state));
  }

  function handleAddNew() {
    navigate("/report-catalog/new");
  }

  function handleEdit(report: CatalogReport) {
    navigate(`/report-catalog/edit/${report.id}`);
  }

  function handleViewDetails(report: CatalogReport) {
    setViewingReport(report);
    setShowDetailModal(true);
  }

  async function handleActivation(report: CatalogReport, active: boolean) {
    if (
      !window.confirm(
        `${active ? "Reactivate" : "Deactivate"} "${report.report_name}"?`,
      )
    ) {
      return;
    }

    try {
      await setCatalogEntryActive(report.id, active);
      setNotice(`Catalog entry ${active ? "reactivated" : "deactivated"} successfully.`);
      await loadData();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to update catalog entry state.");
    }
  }

  function handleStartSubmission(report: CatalogReport) {
    setSubmittingReport(report);
    setSubmissionFormData({
      period_start: todayIso(),
      period_end: todayIso(),
      report_format: report.report_formats[0] || "",
      submission_date: todayIso(),
      comments: "",
      artifact_url: "",
    });
    setShowSubmissionModal(true);
  }

  async function handleSubmissionSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!submittingReport) {
      return;
    }

    try {
      const response = await startSubmission(submittingReport.id, submissionFormData);
      const nextSubmissionId = String(response.id ?? "");
      setShowSubmissionModal(false);
      setNotice("Submission created successfully.");
      await loadData();
      if (nextSubmissionId) {
        navigate(`/submission/${nextSubmissionId}`);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to create submission.");
    }
  }

  return (
    <div className="bg-[#e8f5f0] p-6">
      <div className="mb-6">
        <h1 className="mb-2 text-3xl font-bold text-gray-800">Report Catalog</h1>
        <p className="text-gray-600">
          Manage regulatory report definitions, lifecycle state, and submission creation.
        </p>
      </div>

      {notice && (
        <div className="mb-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      {errorMessage && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="mb-6 grid grid-cols-3 gap-4">
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">Total Reports</div>
          <div className="mt-1 text-2xl font-bold text-gray-800">{reports.length}</div>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">Active</div>
          <div className="mt-1 text-2xl font-bold text-[#2d8b5f]">{activeCount}</div>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">Inactive</div>
          <div className="mt-1 text-2xl font-bold text-gray-400">{inactiveCount}</div>
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="relative max-w-xl flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by report, ID, payor, state, or regulatory body..."
            className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
          />
        </div>

        <label className="flex items-center gap-2 rounded-md bg-white px-4 py-3 text-sm text-gray-700 shadow-sm">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(event) => setShowInactive(event.target.checked)}
            className="rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
          />
          Show Inactive
        </label>

        {canManageReports ? (
          <button
            onClick={handleAddNew}
            className="flex items-center gap-2 rounded-md bg-[#2d8b5f] px-4 py-3 text-white hover:bg-[#3d9b6f]"
          >
            <Plus className="h-4 w-4" />
            Add Report
          </button>
        ) : null}
      </div>

      <div className="overflow-hidden rounded-lg bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                  Report
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                  Scope
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                  Frequency
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                  Formats
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                  Layout
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">
                  Status
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-2">
                    <TableSkeleton rows={6} columns={7} />
                  </td>
                </tr>
              ) : filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    No report definitions found.
                  </td>
                </tr>
              ) : (
                filteredReports.map((report) => (
                  <tr
                    key={report.id}
                    data-testid={`catalog-report-row-${report.id}`}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-4 py-4">
                      <div className="text-sm font-semibold text-gray-900">{report.report_name}</div>
                      <div className="text-xs text-gray-500">{report.id}</div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">
                      {report.payor} • {report.state} • {report.lob}
                      <div className="text-xs text-gray-500">{report.regulatory_body}</div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">
                      {report.frequency}
                      <div className="text-xs text-gray-500">
                        Due day: {report.due_day ?? "As configured"}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">
                      {report.report_formats.join(", ") || "-"}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">{report.layout_version || "-"}</td>
                    <td className="px-4 py-4 text-sm">
                      <span
                        className={`rounded px-2 py-1 text-xs font-medium ${
                          report.is_active === 1
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {report.is_active === 1 ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right text-sm">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleViewDetails(report)}
                          data-testid={`catalog-view-details-${report.id}`}
                          className="rounded bg-gray-100 p-2 text-gray-700 hover:bg-gray-200"
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {canManageReports ? (
                          <button
                            onClick={() => handleEdit(report)}
                            data-testid={`catalog-edit-${report.id}`}
                            className="rounded bg-blue-100 p-2 text-blue-700 hover:bg-blue-200"
                            title="Edit report"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                        ) : null}
                        {canManageReports ? (
                          report.is_active === 1 ? (
                            <button
                              onClick={() => void handleActivation(report, false)}
                              data-testid={`catalog-deactivate-${report.id}`}
                              className="rounded bg-red-100 p-2 text-red-700 hover:bg-red-200"
                              title="Deactivate report"
                            >
                              <Power className="h-4 w-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => void handleActivation(report, true)}
                              data-testid={`catalog-reactivate-${report.id}`}
                              className="rounded bg-green-100 p-2 text-green-700 hover:bg-green-200"
                              title="Reactivate report"
                            >
                              <Power className="h-4 w-4" />
                            </button>
                          )
                        ) : null}
                        {canStartSubmission && report.is_active === 1 && (
                          <button
                            onClick={() => handleStartSubmission(report)}
                            data-testid={`catalog-start-submission-${report.id}`}
                            className="rounded bg-[#2d8b5f] px-3 py-2 text-xs font-medium text-white hover:bg-[#3d9b6f]"
                          >
                            Start Submission
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showDetailModal && viewingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-6xl overflow-y-auto rounded-lg bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{viewingReport.report_name}</h2>
                <p className="text-sm text-gray-600">{viewingReport.id}</p>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-400 hover:text-gray-600"
                title="Close dialog"
              >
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
                      <dd className="font-medium text-gray-800">{viewingReport.payor}</dd>
                    </div>
                    <div>
                      <dt className="text-gray-500">State</dt>
                      <dd className="font-medium text-gray-800">{viewingReport.state}</dd>
                    </div>
                    <div>
                      <dt className="text-gray-500">LOB</dt>
                      <dd className="font-medium text-gray-800">{viewingReport.lob}</dd>
                    </div>
                    <div>
                      <dt className="text-gray-500">Regulatory Body</dt>
                      <dd className="font-medium text-gray-800">{viewingReport.regulatory_body}</dd>
                    </div>
                    <div>
                      <dt className="text-gray-500">Frequency</dt>
                      <dd className="font-medium text-gray-800">{viewingReport.frequency}</dd>
                    </div>
                    <div>
                      <dt className="text-gray-500">Submission Channel</dt>
                      <dd className="font-medium text-gray-800">{viewingReport.submission_channel}</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-gray-500">Description</dt>
                      <dd className="font-medium text-gray-800">{viewingReport.description || "-"}</dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-lg border border-gray-200 p-5">
                  <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
                    <FileSpreadsheet className="h-4 w-4 text-[#2d8b5f]" />
                    Formats and Layout
                  </h3>
                  <div className="space-y-2 text-sm text-gray-700">
                    <div>Formats: {viewingReport.report_formats.join(", ") || "-"}</div>
                    <div>Layout Version: {viewingReport.layout_version || "-"}</div>
                    <div>SLA Profile: {viewingReport.sla_profile_id || "-"}</div>
                  </div>
                </div>

                <div className="rounded-lg border border-gray-200 p-5">
                  <h3 className="mb-3 font-semibold text-gray-800">Active Query</h3>
                  <pre className="overflow-x-auto rounded bg-gray-900 p-4 text-xs text-green-200">
                    {viewingReport.queries || "No active SQL query configured."}
                  </pre>
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-lg border border-gray-200 p-5">
                  <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
                    <GitBranch className="h-4 w-4 text-[#2d8b5f]" />
                    Approval Path
                  </h3>
                  <div className="space-y-3">
                    {viewingReport.approval_path.map((step) => (
                      <div key={`${viewingReport.id}-${step.step_order}`} className="rounded bg-gray-50 p-3 text-sm">
                        <div className="font-medium text-gray-800">
                          Step {step.step_order}: {step.step_name}
                        </div>
                        <div className="text-gray-600">
                          {step.approver_role} • {step.approver_name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {step.is_required ? "Required" : "Optional"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-gray-200 p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-800">Submission History</h3>
                    <Link
                      to={`/submission-queue?report_definition_id=${viewingReport.id}`}
                      className="text-sm font-medium text-[#2d8b5f] hover:text-[#3d9b6f]"
                    >
                      Open Queue View
                    </Link>
                  </div>

                  {getReportSubmissions(viewingReport.id)[0] && (
                    <div className="mb-4 rounded-lg bg-[#f3faf7] p-4 text-sm">
                      <div className="font-semibold text-gray-800">Latest Active Workflow</div>
                      <div className="mt-2 text-gray-700">
                        {getReportSubmissions(viewingReport.id)[0].submission_id} •{" "}
                        {getReportSubmissions(viewingReport.id)[0].current_step_name || displayWorkflowState(getReportSubmissions(viewingReport.id)[0].workflow_state)}
                      </div>
                      <div className="mt-1 text-xs text-gray-500">
                        Owner: {getReportSubmissions(viewingReport.id)[0].current_owner_name || getReportSubmissions(viewingReport.id)[0].assigned_analyst} • Next due: {getReportSubmissions(viewingReport.id)[0].next_due_at ?? getReportSubmissions(viewingReport.id)[0].due_to_state}
                      </div>
                    </div>
                  )}

                  {getReportSubmissions(viewingReport.id).length === 0 ? (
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
                          {getReportSubmissions(viewingReport.id).map((submission) => (
                            <tr key={submission.id}>
                              <td className="px-3 py-3">
                                <Link
                                  to={`/submission/${submission.id}`}
                                  className="font-medium text-blue-700 hover:text-blue-900"
                                >
                                  {submission.submission_id}
                                </Link>
                              </td>
                              <td className="px-3 py-3 text-gray-700">
                                {formatReportingPeriod(submission)}
                              </td>
                              <td className="px-3 py-3 text-gray-700">{submission.due_to_state}</td>
                              <td className="px-3 py-3 text-gray-700">{formatStatus(submission)}</td>
                              <td className="px-3 py-3 text-gray-700">
                                {displayWorkflowState(submission.workflow_state)}
                              </td>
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
      )}

      {showSubmissionModal && submittingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-lg bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Start Submission</h2>
                <p className="text-sm text-gray-600">{submittingReport.report_name}</p>
              </div>
              <button
                onClick={() => setShowSubmissionModal(false)}
                className="text-gray-400 hover:text-gray-600"
                title="Close dialog"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={handleSubmissionSubmit} className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Period Start *</label>
                  <input
                    type="date"
                    value={submissionFormData.period_start}
                    onChange={(event) =>
                      setSubmissionFormData({
                        ...submissionFormData,
                        period_start: event.target.value,
                      })
                    }
                    required
                    title="Submission period start"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Period End *</label>
                  <input
                    type="date"
                    value={submissionFormData.period_end}
                    onChange={(event) =>
                      setSubmissionFormData({
                        ...submissionFormData,
                        period_end: event.target.value,
                      })
                    }
                    required
                    title="Submission period end"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Report Format *</label>
                  <select
                    value={submissionFormData.report_format}
                    onChange={(event) =>
                      setSubmissionFormData({
                        ...submissionFormData,
                        report_format: event.target.value,
                      })
                    }
                    required
                    title="Select report format"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  >
                    {submittingReport.report_formats.map((format) => (
                      <option key={format} value={format}>
                        {format}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Submission Date *</label>
                  <input
                    type="date"
                    value={submissionFormData.submission_date}
                    onChange={(event) =>
                      setSubmissionFormData({
                        ...submissionFormData,
                        submission_date: event.target.value,
                      })
                    }
                    required
                    title="Submission due to state date"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700">Artifact URL</label>
                  <input
                    type="text"
                    value={submissionFormData.artifact_url}
                    onChange={(event) =>
                      setSubmissionFormData({
                        ...submissionFormData,
                        artifact_url: event.target.value,
                      })
                    }
                    placeholder="https://storage.example.com/report-package.xlsx"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700">Comments</label>
                  <textarea
                    value={submissionFormData.comments}
                    onChange={(event) =>
                      setSubmissionFormData({
                        ...submissionFormData,
                        comments: event.target.value,
                      })
                    }
                    rows={4}
                    placeholder="Add any submission notes for the analyst and approvers..."
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowSubmissionModal(false)}
                  className="rounded-md border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-md bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
                >
                  <Send className="h-4 w-4" />
                  Create Submission
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
