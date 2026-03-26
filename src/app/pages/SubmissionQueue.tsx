/**
 * Breadcrumbs: src > app > pages > SubmissionQueue
 * Purpose: Orchestrate the SubmissionQueue page without burying domain logic in JSX.
 * Public contract: Exports the route-level page component for this feature.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { Download, Filter, RotateCcw, Search } from "lucide-react";

import { CardSkeleton } from "../components/ui/skeleton";
import { SubmissionQueueTable } from "../features/submission-queue/SubmissionQueueTable";
import { downloadSubmissionQueueCsv } from "../features/submission-queue/submissionQueueExport";
import { useCurrentAccess } from "../lib/accessPolicy";
import { fetchSubmissions } from "../lib/rrlmsApi";
import {

// Section: module implementation

  displayWorkflowState,
  type SubmissionListItem,
} from "../lib/rrlmsModels";
import {
  isSubmissionAtRisk,
  isSubmissionOverdue,
} from "../lib/submissionSla";
import { useTrackedCachedResource } from "../lib/useTrackedCachedResource";

type QueueMode = "ALL" | "OVERDUE" | "AT_RISK" | "NEEDS_APPROVAL" | "MY_WORK";

export function SubmissionQueue() {
  const [searchParams, setSearchParams] = useSearchParams();
  const reportIdFromUrl = searchParams.get("report_definition_id") ?? "";
  const currentAccess = useCurrentAccess();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReportId, setSelectedReportId] = useState(reportIdFromUrl);
  const [selectedPayor, setSelectedPayor] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedLob, setSelectedLob] = useState("");
  const [selectedWorkflowState, setSelectedWorkflowState] = useState("");
  const [selectedMode, setSelectedMode] = useState<QueueMode>("ALL");
  const [showFilters, setShowFilters] = useState(Boolean(reportIdFromUrl));
  const loadSubmissions = useCallback(() => fetchSubmissions(), []);
  const resource = useTrackedCachedResource<SubmissionListItem[]>({
    cacheKey: "submission:queue",
    scenario: "submission",
    label: "Loading submission queue...",
    load: loadSubmissions,
  });
  const submissions = resource.data ?? [];
  const errorMessage = resource.errorMessage;
  const isLoading = resource.isLoading;

  useEffect(() => {
    if (!reportIdFromUrl) {
      return;
    }
    setSelectedReportId(reportIdFromUrl);
    setShowFilters(true);
  }, [reportIdFromUrl]);

  const actorName = (currentAccess?.actor.actorName ?? "").trim().toLowerCase();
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
    <div className="bg-[var(--secondary)] p-6">
      <div className="mb-6">
        <h1 className="mb-2 text-3xl font-bold text-gray-800">Submission Queue</h1>
        <p className="text-gray-600">Track where each report sits, who owns the next step, and which SLAs need attention.</p>
      </div>

      {errorMessage && (
        <div role="alert" className="mb-4 rounded bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      {isLoading ? (
        <div className="mb-6 grid gap-4 md:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      ) : (
        <div className="mb-6 grid gap-4 md:grid-cols-5">
          <div className="rounded-lg bg-white p-4 shadow-sm">
            <div className="text-sm text-gray-600">Total Visible</div>
            <div className="mt-1 text-2xl font-bold text-gray-800">{filteredSubmissions.length}</div>
          </div>
          <div className="rounded-lg bg-white p-4 shadow-sm">
            <div className="text-sm text-gray-600">My Work</div>
            <div className="mt-1 text-2xl font-bold text-[var(--primary)]">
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
      )}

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
                className="w-full rounded-md border border-gray-300 py-2 pl-10 pr-4 focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>

            <button
              onClick={() => setShowFilters((value) => !value)}
              className={`rounded-md px-4 py-2 ${showFilters || activeFiltersCount > 0 ? "bg-[var(--primary)] text-white hover:bg-[color:var(--brand-header-start)]" : "bg-gray-100 text-gray-700"}`}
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
            onClick={() => downloadSubmissionQueueCsv(filteredSubmissions)}
            className="rounded-md bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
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
                selectedMode === value ? "bg-[var(--primary)] text-white" : "bg-gray-100 text-gray-700"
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
              className="rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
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
              className="rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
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
              className="rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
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
              className="rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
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
              className="rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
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

      <SubmissionQueueTable submissions={filteredSubmissions} isLoading={isLoading} />
    </div>
  );
}
