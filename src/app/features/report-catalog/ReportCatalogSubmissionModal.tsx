/**
 * Breadcrumbs: src > app > features > report catalog > submission modal
 * Purpose: Render the submission-creation modal separately from the route-level Report Catalog page.
 * Public contract: Exports the submission modal used by the Report Catalog route.
 */

import type { FormEvent } from "react";
import { Send, X } from "lucide-react";

import type { CatalogReport } from "../../lib/rrlmsModels";
import type { SubmissionFormState } from "./reportCatalogPageUtils";


// Section: submission modal

type ReportCatalogSubmissionModalProps = {
  report: CatalogReport | null;
  formData: SubmissionFormState;
  onChange: <Field extends keyof SubmissionFormState>(
    field: Field,
    value: SubmissionFormState[Field],
  ) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
};

export function ReportCatalogSubmissionModal({
  report,
  formData,
  onChange,
  onClose,
  onSubmit,
}: ReportCatalogSubmissionModalProps) {
  if (!report) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Start Submission</h2>
            <p className="text-sm text-gray-600">{report.report_name}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" title="Close dialog">
            <X className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={(event) => void onSubmit(event)} className="p-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Period Start *</label>
              <input
                type="date"
                value={formData.period_start}
                onChange={(event) => onChange("period_start", event.target.value)}
                required
                title="Submission period start"
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Period End *</label>
              <input
                type="date"
                value={formData.period_end}
                onChange={(event) => onChange("period_end", event.target.value)}
                required
                title="Submission period end"
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Report Format *</label>
              <select
                value={formData.report_format}
                onChange={(event) => onChange("report_format", event.target.value)}
                required
                title="Select report format"
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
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
                required
                title="Submission due to state date"
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              />
            </div>
            <div className="col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700">Artifact URL</label>
              <input
                type="text"
                value={formData.artifact_url}
                onChange={(event) => onChange("artifact_url", event.target.value)}
                placeholder="https://storage.example.com/report-package.xlsx"
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              />
            </div>
            <div className="col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700">Comments</label>
              <textarea
                value={formData.comments}
                onChange={(event) => onChange("comments", event.target.value)}
                rows={4}
                placeholder="Add any submission notes for the analyst and approvers..."
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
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
  );
}
