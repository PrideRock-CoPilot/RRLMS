import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Download, Eye, Filter, RotateCcw, Search } from "lucide-react";

import { fetchDashboard, fetchSubmissions } from "../lib/rrlmsApi";
import {
  displayWorkflowState,
  formatReportingPeriod,
  type DashboardData,
  type SubmissionListItem,
} from "../lib/rrlmsModels";
import {
  formatSlaStatus,
  getSlaBadgeClass,
  getSubmissionOverallSlaStatus,
  isSubmissionAtRisk,
  isSubmissionOverdue,
} from "../lib/submissionSla";
import { TableSkeleton } from "../components/ui/skeleton";

type QueueMode = "ALL" | "OVERDUE" | "AT_RISK" | "NEEDS_APPROVAL" | "MY_WORK";

function downloadCsv(rows: SubmissionListItem[]) {
  const headers = [
    "Submission ID",
    "Report Name",
    "State",
    "LOB",
    "Workflow State",
    "Current Step",
    "Current Owner",
    "Submission SLA",
    "Approval SLA",
    "Task SLA",
    "Next Due",
    "Due To State",
    "Alerts",
    "Lifecycle Flagged",
    "Lifecycle Flag Reason",
  ];

  const values = rows.map((submission) => [
    submission.submission_id,
    submission.report_name,
    submission.state,
    submission.lob,
    submission.workflow_state,
    submission.current_step_name,
    submission.current_owner_name,
    submission.submission_sla_status,
    submission.approval_sla_status,
    submission.task_sla_status,
    submission.next_due_at ?? "",
    submission.due_to_state,
    String(submission.alert_count),
    submission.lifecycle_flagged ? "Yes" : "No",
    submission.lifecycle_flag_reason,
  ]);

  const csv = [headers, ...values]
    .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "rrlms-submission-queue.csv";
  anchor.click();
  URL.revokeObjectURL(url);
}

export function SubmissionQueue() {
  const [searchParams, setSearchParams] = useSearchParams();
  const reportIdFromUrl = searchParams.get("report_definition_id") ?? "";

  const [submissions, setSubmissions] = useState<SubmissionListItem[]>([]);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReportId, setSelectedReportId] = useState(reportIdFromUrl);
  const [selectedPayor, setSelectedPayor] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedLob, setSelectedLob] = useState("");
  const [selectedWorkflowState, setSelectedWorkflowState] = useState("");
  const [selectedMode, setSelectedMode] = useState<QueueMode>("ALL");
  const [showFilters, setShowFilters] = useState(Boolean(reportIdFromUrl));
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    Promise.all([fetchSubmissions(), fetchDashboard()])
      .then(([submissionData, dashboardData]) => {
        if (!isMounted) {
          return;
        }
        setSubmissions(submissionData);
        setDashboard(dashboardData);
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
  }, []);

  useEffect(() => {
    if (!reportIdFromUrl) {
      return;
    }
    setSelectedReportId(reportIdFromUrl);
    setShowFilters(true);
  }, [reportIdFromUrl]);

  const actorName = (dashboard?.auth.actor_name ?? "").trim().toLowerCase();
  const uniqueReports = useMemo(
    () =>
      Array.from(
        new Map(
          submissions.map((submission) => [
            submission.report_id,
            { id: submission.report_id, name: submission.report_name },
          ]),
        ).values(),
      ),
    [submissions],
  );
  const uniquePayors = useMemo(
    () => Array.from(new Set(submissions.map((submission) => submission.payor))).sort(),
    [submissions],
  );
  const uniqueStates = useMemo(
    () => Array.from(new Set(submissions.map((submission) => submission.state))).sort(),
    [submissions],
  );
  const uniqueLobs = useMemo(
    () => Array.from(new Set(submissions.map((submission) => submission.lob))).sort(),
    [submissions],
  );
  const uniqueWorkflowStates = useMemo(
    () => Array.from(new Set(submissions.map((submission) => submission.workflow_state))).sort(),
    [submissions],
  );

  const filteredSubmissions = useMemo(
    () =>
      submissions.filter((submission) => {
        const matchesSearch =
          searchTerm === "" ||
          submission.submission_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          submission.report_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          submission.current_owner_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          submission.current_step_name.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesMode =
          selectedMode === "ALL" ||
          (selectedMode === "OVERDUE" && isSubmissionOverdue(submission)) ||
          (selectedMode === "AT_RISK" && isSubmissionAtRisk(submission)) ||
          (selectedMode === "NEEDS_APPROVAL" && submission.pending_approval_count > 0) ||
          (selectedMode === "MY_WORK" && actorName !== "" && submission.current_owner_name.trim().toLowerCase() === actorName);

        return (
          matchesSearch &&
          matchesMode &&
          (selectedReportId === "" || submission.report_id === selectedReportId) &&
          (selectedPayor === "" || submission.payor === selectedPayor) &&
          (selectedState === "" || submission.state === selectedState) &&
          (selectedLob === "" || submission.lob === selectedLob) &&
          (selectedWorkflowState === "" || submission.workflow_state === selectedWorkflowState)
        );
      }),
    [
      actorName,
      searchTerm,
      selectedLob,
      selectedMode,
      selectedPayor,
      selectedReportId,
      selectedState,
      selectedWorkflowState,
      submissions,
    ],
  );

  const activeFiltersCount = [
    selectedReportId,
    selectedPayor,
    selectedState,
    selectedLob,
    selectedWorkflowState,
    selectedMode !== "ALL" ? selectedMode : "",
  ].filter(Boolean).length;

  function handleReportFilterChange(value: string) {
    setSelectedReportId(value);
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set("report_definition_id", value);
    } else {
      nextParams.delete("report_definition_id");
    }
    setSearchParams(nextParams);
  }

  function clearAllFilters() {
    setSearchTerm("");
    setSelectedReportId("");
    setSelectedPayor("");
    setSelectedState("");
    setSelectedLob("");
    setSelectedWorkflowState("");
    setSelectedMode("ALL");
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("report_definition_id");
    setSearchParams(nextParams);
  }

  return (
    <div className="bg-[#e8f5f0] p-6">
      <div className="mb-6">
        <h1 className="mb-2 text-3xl font-bold text-gray-800">Submission Queue</h1>
        <p className="text-gray-600">Track where each report sits, who owns the next step, and which SLAs need attention.</p>
      </div>

      {errorMessage && (
        <div className="mb-4 rounded bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="mb-6 grid gap-4 md:grid-cols-5">
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">Total Visible</div>
          <div className="mt-1 text-2xl font-bold text-gray-800">{filteredSubmissions.length}</div>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">My Work</div>
          <div className="mt-1 text-2xl font-bold text-[#2d8b5f]">
            {filteredSubmissions.filter((submission) => submission.current_owner_name.trim().toLowerCase() === actorName).length}
          </div>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">Overdue</div>
          <div className="mt-1 text-2xl font-bold text-red-600">
            {filteredSubmissions.filter(isSubmissionOverdue).length}
          </div>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">At Risk</div>
          <div className="mt-1 text-2xl font-bold text-amber-600">
            {filteredSubmissions.filter(isSubmissionAtRisk).length}
          </div>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">Need Approval</div>
          <div className="mt-1 text-2xl font-bold text-blue-600">
            {filteredSubmissions.filter((submission) => submission.pending_approval_count > 0).length}
          </div>
        </div>
      </div>

      <div className="mb-6 rounded-lg bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-1 flex-wrap gap-4">
            <div className="relative min-w-[16rem] flex-1">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by submission, report, owner, or current step..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="w-full rounded-md border border-gray-300 py-2 pl-10 pr-4 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              />
            </div>

            <button
              onClick={() => setShowFilters((value) => !value)}
              className={`rounded-md px-4 py-2 ${showFilters || activeFiltersCount > 0 ? "bg-[#2d8b5f] text-white" : "bg-gray-100 text-gray-700"}`}
            >
              <span className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
              </span>
            </button>

            {activeFiltersCount > 0 && (
              <button
                onClick={clearAllFilters}
                className="rounded-md bg-gray-100 px-4 py-2 text-gray-700"
              >
                <span className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4" />
                  Clear All
                </span>
              </button>
            )}
          </div>

          <button
            onClick={() => downloadCsv(filteredSubmissions)}
            className="rounded-md bg-gray-600 px-4 py-2 text-white"
          >
            <span className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export
            </span>
          </button>
        </div>

        <div className="mb-4 flex flex-wrap gap-2 border-b border-gray-200 pb-4">
          {[
            ["ALL", "All"],
            ["MY_WORK", "My Work"],
            ["NEEDS_APPROVAL", "Needs Approval"],
            ["OVERDUE", "Overdue"],
            ["AT_RISK", "At Risk"],
          ].map(([value, label]) => (
            <button
              key={value}
              onClick={() => setSelectedMode(value as QueueMode)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                selectedMode === value ? "bg-[#2d8b5f] text-white" : "bg-gray-100 text-gray-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {showFilters && (
          <div className="grid gap-4 md:grid-cols-5">
            <select
              title="Filter by report"
              value={selectedReportId}
              onChange={(event) => handleReportFilterChange(event.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
            >
              <option value="">All Reports</option>
              {uniqueReports.map((report) => (
                <option key={report.id} value={report.id}>
                  {report.id} - {report.name}
                </option>
              ))}
            </select>

            <select
              title="Filter by payor"
              value={selectedPayor}
              onChange={(event) => setSelectedPayor(event.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
            >
              <option value="">All Payors</option>
              {uniquePayors.map((payor) => (
                <option key={payor} value={payor}>
                  {payor}
                </option>
              ))}
            </select>

            <select
              title="Filter by state"
              value={selectedState}
              onChange={(event) => setSelectedState(event.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
            >
              <option value="">All States</option>
              {uniqueStates.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>

            <select
              title="Filter by lob"
              value={selectedLob}
              onChange={(event) => setSelectedLob(event.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
            >
              <option value="">All LOBs</option>
              {uniqueLobs.map((lob) => (
                <option key={lob} value={lob}>
                  {lob}
                </option>
              ))}
            </select>

            <select
              title="Filter by workflow state"
              value={selectedWorkflowState}
              onChange={(event) => setSelectedWorkflowState(event.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
            >
              <option value="">All Workflow States</option>
              {uniqueWorkflowStates.map((state) => (
                <option key={state} value={state}>
                  {displayWorkflowState(state)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-lg bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Submission</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Period</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Current Step</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Owner</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Due Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-2">
                    <TableSkeleton rows={8} columns={6} />
                  </td>
                </tr>
              ) : filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No submissions found. Try adjusting your filters.
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((submission) => {
                  const overallSlaStatus = getSubmissionOverallSlaStatus(submission);
                  const isOverdue = isSubmissionOverdue(submission);
                  const isAtRisk = isSubmissionAtRisk(submission);

                  return (
                    <tr
                      key={submission.id}
                      data-testid={`submission-queue-row-${submission.id}`}
                      className={isOverdue ? "bg-red-50 hover:bg-red-100/50" : "hover:bg-gray-50"}
                    >
                      <td className="px-4 py-3 text-sm">
                        <Link
                          to={`/submission/${submission.id}`}
                          className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {submission.submission_id}
                        </Link>
                        <div className="mt-0.5 text-xs text-gray-500">{submission.report_name}</div>
                        {submission.lifecycle_flagged ? (
                          <div className="mt-1">
                            <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                              Lifecycle Flag: {submission.lifecycle_flag_reason || "Tracked"}
                            </span>
                          </div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {formatReportingPeriod(submission)}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="font-medium text-gray-900">
                          {submission.current_step_name || displayWorkflowState(submission.workflow_state)}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {submission.current_owner_name || submission.assigned_analyst || "-"}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className={`font-medium ${isOverdue ? "text-red-700" : isAtRisk ? "text-amber-700" : "text-gray-700"}`}>
                          {submission.next_due_at ?? submission.due_to_state}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="space-y-2">
                          <div>
                            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getSlaBadgeClass(overallSlaStatus)}`}>
                              Overall {formatSlaStatus(overallSlaStatus)}
                            </span>
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="w-20 text-xs text-gray-500">Submission:</span>
                              <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${getSlaBadgeClass(submission.submission_sla_status)}`}>
                                {formatSlaStatus(submission.submission_sla_status)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="w-20 text-xs text-gray-500">Approval:</span>
                              <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${getSlaBadgeClass(submission.approval_sla_status)}`}>
                                {formatSlaStatus(submission.approval_sla_status)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="w-20 text-xs text-gray-500">Task:</span>
                              <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${getSlaBadgeClass(submission.task_sla_status)}`}>
                                {formatSlaStatus(submission.task_sla_status)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
