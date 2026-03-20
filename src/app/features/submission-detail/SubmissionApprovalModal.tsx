/**
 * Breadcrumbs: src > app > features > submission-detail > submission approval modal
 * Purpose: Render the native approval runtime action dialog for the submission detail feature.
 * Public contract: Exports the approval modal component for the submission detail page.
 */
import type { FormEvent } from "react";
import { XCircle } from "lucide-react";

import { APPROVAL_ACTION_OPTIONS, type ApprovalFormData } from "./submissionDetailModels";
import type { SubmissionApprovalAssignment } from "../../lib/rrlmsModels";

type SubmissionApprovalModalProps = {
  isOpen: boolean;
  selectedApprovalAssignment: SubmissionApprovalAssignment | null;
  approvalFormData: ApprovalFormData;
  selectedApprovalAction: (typeof APPROVAL_ACTION_OPTIONS)[number];
  onApprovalFormChange: (patch: Partial<ApprovalFormData>) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
};

export function SubmissionApprovalModal({
  isOpen,
  selectedApprovalAssignment,
  approvalFormData,
  selectedApprovalAction,
  onApprovalFormChange,
  onClose,
  onSubmit,
}: SubmissionApprovalModalProps) {
  if (!isOpen || !selectedApprovalAssignment) {
    return null;
  }

  const requiresTargets = ["DELEGATE", "ESCALATE", "REASSIGN"].includes(
    approvalFormData.action,
  );
  const targetLabel =
    approvalFormData.action === "ESCALATE"
      ? "Escalation Targets"
      : approvalFormData.action === "REASSIGN"
        ? "Reassignment Targets"
        : "Delegate Targets";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-xl font-bold text-gray-800">Approval Decision</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" title="Close dialog" aria-label="Close dialog">
            <XCircle className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={(event) => void onSubmit(event)} className="p-6">
          <div className="mb-6 rounded-lg bg-gray-50 p-4">
            <h3 className="mb-2 font-semibold text-gray-800">{selectedApprovalAssignment.workflow_step_name}</h3>
            <p className="text-sm text-gray-600">
              Assignee: <strong>{selectedApprovalAssignment.assignee_name}</strong> • {selectedApprovalAssignment.assignee_role}
            </p>
            <p className="mt-1 text-sm text-gray-600">
              Status: <strong>{selectedApprovalAssignment.status}</strong> • Due: {selectedApprovalAssignment.due_at ?? "-"}
            </p>
          </div>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Action *</label>
              <select
                data-testid="submission-approval-action"
                value={approvalFormData.action}
                onChange={(event) =>
                  onApprovalFormChange({
                    action: event.target.value as ApprovalFormData["action"],
                  })
                }
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              >
                {APPROVAL_ACTION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-sm text-gray-500">
                {selectedApprovalAction.description}
              </p>
            </div>
            <label className="block text-sm font-medium text-gray-700">
              Comments
              <textarea
                data-testid="submission-approval-comments"
                value={approvalFormData.comments}
                onChange={(event) => onApprovalFormChange({ comments: event.target.value })}
                rows={4}
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                placeholder="Add reviewer context, evidence, or instructions..."
              />
            </label>
            {requiresTargets ? (
              <label className="block text-sm font-medium text-gray-700">
                {targetLabel} *
                <textarea
                  data-testid="submission-approval-targets"
                  value={approvalFormData.target_rows}
                  onChange={(event) =>
                    onApprovalFormChange({ target_rows: event.target.value })
                  }
                  required
                  rows={4}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                  placeholder="One target per line: name|email|role"
                />
              </label>
            ) : null}
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-md border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50">
              Cancel
            </button>
            <button
              data-testid="submission-approval-submit"
              type="submit"
              className="rounded-md bg-[#2d8b5f] px-6 py-2 text-white hover:bg-[#3d9b6f]"
            >
              Submit {selectedApprovalAction.label}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
