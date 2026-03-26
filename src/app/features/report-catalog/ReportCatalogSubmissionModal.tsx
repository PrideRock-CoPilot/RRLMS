/**
 * Breadcrumbs: src > app > features > report catalog > submission modal
 * Purpose: Render the submission-creation modal separately from the route-level Report Catalog page.
 * Public contract: Exports the submission modal used by the Report Catalog route.
 */

import { type FormEvent, useEffect, useMemo, useState } from "react";
import { LoaderCircle, Mail, PlayCircle, Send } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import type { CatalogReport } from "../../lib/rrlmsModels";
import {
  buildSubmissionLaunchStages,
  buildSubmissionWorkflowPreview,
  type SubmissionFormState,
} from "./reportCatalogPageUtils";


// Section: submission modal

type ReportCatalogSubmissionModalProps = {
  report: CatalogReport | null;
  formData: SubmissionFormState;
  onChange: <Field extends keyof SubmissionFormState>(
    field: Field,
    value: SubmissionFormState[Field],
  ) => void;
  errorMessage?: string;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
};

export function ReportCatalogSubmissionModal({
  report,
  formData,
  onChange,
  errorMessage = "",
  isSubmitting,
  onClose,
  onSubmit,
}: ReportCatalogSubmissionModalProps) {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!isSubmitting) {
      setElapsedMs(0);
      return undefined;
    }

    const startedAt = Date.now();
    const intervalId = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isSubmitting]);

  const launchStages = useMemo(
    () => buildSubmissionLaunchStages(report),
    [report],
  );
  const workflowPreview = useMemo(
    () => buildSubmissionWorkflowPreview(report),
    [report],
  );
  const focusedStageIndex = isSubmitting
    ? Math.min(Math.floor(elapsedMs / 12000), Math.max(launchStages.length - 1, 0))
    : -1;
  const waitingHelperText =
    elapsedMs >= 30000
      ? "Databricks is still provisioning records for this submission. Keep the dialog open while RRLMS finishes the workflow kickoff."
      : "RRLMS will navigate to the submission detail page as soon as the Databricks kickoff request returns.";
  const approvalStepCount = workflowPreview.filter((step) => step.stepType === "APPROVAL").length;
  const emailStepCount = workflowPreview.filter((step) => step.sendsEmail).length;
  const workItemCount = workflowPreview.filter((step) => step.stepType !== "APPROVAL").length;
  const currentLaunchStage =
    focusedStageIndex >= 0 ? launchStages[focusedStageIndex] ?? null : null;

  if (!report) {
    return null;
  }

  return (
    <Dialog open={Boolean(report)} onOpenChange={(open) => { if (!open && !isSubmitting) { onClose(); } }}>
      <DialogContent
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border-0 bg-white p-0 shadow-2xl"
        onEscapeKeyDown={(event) => {
          if (isSubmitting) {
            event.preventDefault();
          }
        }}
        onInteractOutside={(event) => {
          if (isSubmitting) {
            event.preventDefault();
          }
        }}
      >
        <DialogHeader className="border-b border-gray-200 px-6 py-4 text-left">
          <DialogTitle className="text-2xl font-bold text-gray-800">Start Submission</DialogTitle>
          <DialogDescription className="text-sm text-gray-600">
            {report.report_name}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={(event) => void onSubmit(event)} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
            {errorMessage ? (
              <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {errorMessage}
              </div>
            ) : null}

            {isSubmitting ? (
              <div className="mb-5 rounded-xl border border-[var(--ring)]/30 bg-[color:var(--brand-surface)] px-4 py-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--primary)]">
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      Submission Kickoff
                    </div>
                    <p className="mt-2 text-sm leading-6 text-gray-700">{waitingHelperText}</p>
                    {currentLaunchStage ? (
                      <div className="mt-3 rounded-lg bg-white px-4 py-3 ring-1 ring-[var(--ring)]/10">
                        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
                          Current Step
                        </div>
                        <div className="mt-1 font-medium text-gray-900">
                          {currentLaunchStage.label}
                        </div>
                        <p className="mt-1 text-sm leading-6 text-gray-600">
                          {currentLaunchStage.detail}
                        </p>
                      </div>
                    ) : null}
                  </div>

                  <div className="rounded-lg bg-white px-4 py-3 text-sm text-gray-600 ring-1 ring-gray-200/80">
                    <div className="font-semibold text-gray-900">Kickoff Scope</div>
                    <div className="mt-1">{workflowPreview.length} workflow step{workflowPreview.length === 1 ? "" : "s"}</div>
                    <div className="mt-1">{approvalStepCount} approval step{approvalStepCount === 1 ? "" : "s"}</div>
                    <div className="mt-1">{emailStepCount} email-enabled step{emailStepCount === 1 ? "" : "s"}</div>
                  </div>
                </div>

                <details className="mt-3 rounded-lg bg-white px-4 py-3 ring-1 ring-gray-200/80">
                  <summary className="cursor-pointer text-sm font-medium text-[var(--primary)]">
                    Show kickoff stages
                  </summary>
                  <div className="mt-3 space-y-2">
                    {launchStages.map((stage, index) => (
                      <div key={stage.id} className="flex items-start justify-between gap-3 rounded-lg border border-gray-100 px-3 py-2">
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900">{stage.label}</div>
                          <p className="mt-1 text-sm leading-6 text-gray-600">{stage.detail}</p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] ${
                            index === focusedStageIndex
                              ? "bg-[#dff2e8] text-[#1f6d49]"
                              : index < focusedStageIndex
                                ? "bg-amber-50 text-amber-700"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {index === focusedStageIndex
                            ? "Current"
                            : index < focusedStageIndex
                              ? "Requested"
                              : "Queued"}
                        </span>
                      </div>
                    ))}
                  </div>
                </details>
              </div>
            ) : (
              <div className="mb-5 rounded-xl border border-gray-200 bg-[#f8fbfa] px-4 py-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--primary)]">
                  <PlayCircle className="h-4 w-4" />
                  Submission Kickoff
                </div>
                <p className="mt-2 text-sm leading-6 text-gray-700">
                  Create Submission will open the filing shell, start the configured workflow, and queue notifications tied to this report.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-700 ring-1 ring-gray-200">
                    {workflowPreview.length} workflow step{workflowPreview.length === 1 ? "" : "s"}
                  </span>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-700 ring-1 ring-gray-200">
                    {workItemCount} work item{workItemCount === 1 ? "" : "s"}
                  </span>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-700 ring-1 ring-gray-200">
                    {approvalStepCount} approval step{approvalStepCount === 1 ? "" : "s"}
                  </span>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-700 ring-1 ring-gray-200">
                    {emailStepCount} email-enabled step{emailStepCount === 1 ? "" : "s"}
                  </span>
                </div>
                <details className="mt-3 rounded-lg bg-white px-4 py-3 ring-1 ring-gray-200/80">
                  <summary className="cursor-pointer text-sm font-medium text-[var(--primary)]">
                    Preview workflow steps about to start
                  </summary>
                  <div className="mt-3 space-y-2">
                    {workflowPreview.map((step, index) => (
                      <div key={step.id} className="rounded-lg border border-gray-100 px-3 py-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-gray-900">
                            {index + 1}. {step.label}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                            {step.stepType.replace("_", " ")}
                          </span>
                          {step.sendsEmail ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[color:var(--brand-surface)] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
                              <Mail className="h-3 w-3" />
                              Email
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-sm leading-6 text-gray-600">{step.detail}</p>
                      </div>
                    ))}
                  </div>
                </details>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Period Start *</label>
              <input
                type="date"
                value={formData.period_start}
                onChange={(event) => onChange("period_start", event.target.value)}
                disabled={isSubmitting}
                required
                title="Submission period start"
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Period End *</label>
              <input
                type="date"
                value={formData.period_end}
                onChange={(event) => onChange("period_end", event.target.value)}
                disabled={isSubmitting}
                required
                title="Submission period end"
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Report Format *</label>
              <select
                value={formData.report_format}
                onChange={(event) => onChange("report_format", event.target.value)}
                disabled={isSubmitting}
                required
                title="Select report format"
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              >
                {report.report_formats.map((format) => (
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
                value={formData.submission_date}
                onChange={(event) => onChange("submission_date", event.target.value)}
                disabled={isSubmitting}
                required
                title="Submission due to state date"
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
            <div className="col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700">Artifact URL</label>
              <input
                type="text"
                value={formData.artifact_url}
                onChange={(event) => onChange("artifact_url", event.target.value)}
                disabled={isSubmitting}
                placeholder="https://storage.example.com/report-package.xlsx"
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
            <div className="col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700">Comments</label>
              <textarea
                value={formData.comments}
                onChange={(event) => onChange("comments", event.target.value)}
                disabled={isSubmitting}
                rows={4}
                placeholder="Add any submission notes for the analyst and approvers..."
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
            </div>
          </div>

          <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 border-t border-gray-200 bg-white px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-md border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)] disabled:cursor-not-allowed disabled:opacity-80"
            >
              {isSubmitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {isSubmitting ? "Creating Submission..." : "Create Submission"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
