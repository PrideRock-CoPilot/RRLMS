/**
 * Breadcrumbs: src > app > pages > ReportCatalog
 * Purpose: Orchestrate the Report Catalog route without burying table and modal rendering in the page file.
 * Public contract: Exports the route-level Report Catalog page.
 */
import { useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useLocation, useNavigate } from "react-router";

import { ReportCatalogDetailModal } from "../features/report-catalog/ReportCatalogDetailModal";
import { ReportCatalogSubmissionModal } from "../features/report-catalog/ReportCatalogSubmissionModal";
import { ReportCatalogTable } from "../features/report-catalog/ReportCatalogTable";
import {
  createSubmissionFormState,
  filterCatalogReports,
  type SubmissionFormState,
  sortReportSubmissions,
} from "../features/report-catalog/reportCatalogPageUtils";
import { hasMinimumRole, useCurrentAccess } from "../lib/accessPolicy";
import { fetchCatalog, fetchSubmissions, setCatalogEntryActive, startSubmission } from "../lib/rrlmsApi";
import type { CatalogReport, SubmissionListItem } from "../lib/rrlmsModels";


// Section: route orchestration

export function ReportCatalog() {
  const currentAccess = useCurrentAccess();
  const navigate = useNavigate();
  const location = useLocation();
  const initialNotice = (location.state as { successMessage?: string } | null)?.successMessage ?? "";
  const canManageReports = hasMinimumRole(currentAccess?.actor.actorRole ?? "", "ADMIN");
  const canStartSubmission = hasMinimumRole(currentAccess?.actor.actorRole ?? "", "ANALYST");

  const [reports, setReports] = useState<CatalogReport[]>([]);
  const [reportHistory, setReportHistory] = useState<SubmissionListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState(initialNotice);
  const [showInactive, setShowInactive] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewingReport, setViewingReport] = useState<CatalogReport | null>(null);
  const [submittingReport, setSubmittingReport] = useState<CatalogReport | null>(null);
  const [submissionFormData, setSubmissionFormData] = useState<SubmissionFormState>(createSubmissionFormState());

  async function loadCatalog() {
    setIsLoading(true);
    try {
      setReports(await fetchCatalog());
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to load report catalog.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadCatalog();
  }, []);

  useEffect(() => {
    if (!viewingReport) {
      setReportHistory([]);
      setIsHistoryLoading(false);
      return;
    }

    let isActive = true;
    setIsHistoryLoading(true);
    const query = new URLSearchParams({ reportId: viewingReport.id });

    fetchSubmissions(query)
      .then((submissionData) => {
        if (isActive) {
          setReportHistory(submissionData);
          setErrorMessage("");
        }
      })
      .catch((error: Error) => {
        if (isActive) {
          setErrorMessage(error.message);
        }
      })
      .finally(() => {
        if (isActive) {
          setIsHistoryLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [viewingReport]);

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
    () => filterCatalogReports(reports, searchTerm, showInactive),
    [reports, searchTerm, showInactive],
  );
  const activeCount = reports.filter((report) => report.is_active === 1).length;
  const inactiveCount = reports.filter((report) => report.is_active === 0).length;
  const viewingReportSubmissions = useMemo(
    () => sortReportSubmissions(reportHistory),
    [reportHistory],
  );

  function handleEdit(report: CatalogReport) {
    navigate(`/report-catalog/edit/${report.id}`);
  }

  function handleViewDetails(report: CatalogReport) {
    setViewingReport(report);
  }

  async function handleActivation(report: CatalogReport, active: boolean) {
    if (!window.confirm(`${active ? "Reactivate" : "Deactivate"} "${report.report_name}"?`)) {
      return;
    }

    try {
      await setCatalogEntryActive(report.id, active);
      setNotice(`Catalog entry ${active ? "reactivated" : "deactivated"} successfully.`);
      await loadCatalog();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to update catalog entry state.");
    }
  }

  function handleStartSubmission(report: CatalogReport) {
    setSubmittingReport(report);
    setSubmissionFormData(createSubmissionFormState(report));
  }

  function handleSubmissionFieldChange<Field extends keyof SubmissionFormState>(
    field: Field,
    value: SubmissionFormState[Field],
  ) {
    setSubmissionFormData((currentData) => ({ ...currentData, [field]: value }));
  }

  async function handleSubmissionSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!submittingReport) {
      return;
    }

    try {
      const response = await startSubmission(submittingReport.id, submissionFormData);
      const nextSubmissionId = String(response.id ?? "");
      setSubmittingReport(null);
      setNotice("Submission created successfully.");
      await loadCatalog();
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
        <p className="text-gray-600">Manage regulatory report definitions, lifecycle state, and submission creation.</p>
      </div>

      {notice ? (
        <div className="mb-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {notice}
        </div>
      ) : null}

      {errorMessage ? (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      ) : null}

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
            onClick={() => navigate("/report-catalog/new")}
            className="flex items-center gap-2 rounded-md bg-[#2d8b5f] px-4 py-3 text-white hover:bg-[#3d9b6f]"
          >
            <Plus className="h-4 w-4" />
            Add Report
          </button>
        ) : null}
      </div>

      <ReportCatalogTable
        reports={filteredReports}
        isLoading={isLoading}
        canManageReports={canManageReports}
        canStartSubmission={canStartSubmission}
        onEdit={handleEdit}
        onViewDetails={handleViewDetails}
        onActivation={handleActivation}
        onStartSubmission={handleStartSubmission}
      />

      <ReportCatalogDetailModal
        report={viewingReport}
        submissions={viewingReportSubmissions}
        isHistoryLoading={isHistoryLoading}
        onClose={() => setViewingReport(null)}
      />

      <ReportCatalogSubmissionModal
        report={submittingReport}
        formData={submissionFormData}
        onChange={handleSubmissionFieldChange}
        onClose={() => setSubmittingReport(null)}
        onSubmit={handleSubmissionSubmit}
      />
    </div>
  );
}
