/**
 * Breadcrumbs: src > app > features > submission-detail > submission artifact modal
 * Purpose: Render the upload-artifact dialog for the submission detail feature.
 * Public contract: Exports the artifact modal component for the submission detail page.
 */
import type { FormEvent } from "react";
import { XCircle } from "lucide-react";

import { ARTIFACT_TYPES } from "../../lib/domain";
import type { ArtifactFormData, ArtifactType } from "./submissionDetailModels";

type SubmissionArtifactModalProps = {
  isOpen: boolean;
  artifactFormData: ArtifactFormData;
  onArtifactFormChange: (patch: Partial<ArtifactFormData>) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
};

export function SubmissionArtifactModal({
  isOpen,
  artifactFormData,
  onArtifactFormChange,
  onClose,
  onSubmit,
}: SubmissionArtifactModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-xl font-bold text-gray-800">Upload Artifact</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" title="Close dialog" aria-label="Close dialog">
            <XCircle className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={(event) => void onSubmit(event)} className="p-6">
          <div className="space-y-4">
            <label className="block text-sm font-medium text-gray-700">
              Artifact Name *
              <input
                type="text"
                value={artifactFormData.artifact_name}
                onChange={(event) => onArtifactFormChange({ artifact_name: event.target.value })}
                required
                title="Artifact name"
                placeholder="Monthly_Enrollment_Report_Feb2026.xlsx"
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              Artifact URL / Path *
              <input
                type="text"
                value={artifactFormData.artifact_url}
                onChange={(event) => onArtifactFormChange({ artifact_url: event.target.value })}
                required
                title="Artifact URL"
                placeholder="https://storage.example.com/report-package.xlsx"
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="block text-sm font-medium text-gray-700">
                Artifact Type *
                <select
                  value={artifactFormData.artifact_type}
                  onChange={(event) => onArtifactFormChange({ artifact_type: event.target.value as ArtifactType })}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  title="Select artifact type"
                >
                  {ARTIFACT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Version
                <input
                  type="text"
                  value={artifactFormData.version}
                  onChange={(event) => onArtifactFormChange({ version: event.target.value })}
                  title="Artifact version"
                  placeholder="v1.0"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                />
              </label>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-md border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" className="rounded-md bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]">
              Upload Artifact
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
