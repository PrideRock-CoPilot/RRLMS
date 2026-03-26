/**
 * Breadcrumbs: src > app > features > submission-detail > submission approval modal
 * Purpose: Render the native approval runtime action dialog for the submission detail feature.
 * Public contract: Exports the approval modal component for the submission detail page.
 */
import type { FormEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";

import type { SubmissionApprovalAssignment } from "../../lib/rrlmsModels";
import type { ApprovalFormData } from "./submissionDetailModels";
import { APPROVAL_ACTION_OPTIONS } from "./submissionDetailOptions";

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
  const isOverrideAction = selectedApprovalAssignment.requires_override_reason;
  const targetLabel =
    approvalFormData.action === "ESCALATE"
      ? "Escalation Targets"
      : approvalFormData.action === "REASSIGN"
        ? "Reassignment Targets"
        : "Delegate Targets";
  const summaryId = "submission-approval-summary";
  const actionFieldId = "submission-approval-action-field";
  const actionFieldHelpId = "submission-approval-action-help";
  const commentsFieldId = "submission-approval-comments-field";
  const overrideReasonFieldId = "submission-approval-override-reason-field";
  const targetsFieldId = "submission-approval-targets-field";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) { onClose(); } }}>
      <DialogContent className="w-full max-w-2xl overflow-hidden border-0 bg-white p-0 shadow-2xl">
        <DialogHeader className="border-b border-gray-200 px-6 py-4">
          <DialogTitle className="text-xl font-bold text-gray-800">Approval Decision</DialogTitle>
          <DialogDescription className="text-sm text-gray-600">
            Review the selected assignment, then record the approval action and supporting context.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={(event) => void onSubmit(event)} className="p-6" aria-describedby={summaryId}>
          <div className={`mb-6 rounded-lg p-4 ${
            isOverrideAction
              ? "border border-amber-200 bg-amber-50"
              : "bg-gray-50"
          }`} id={summaryId}>
            <h3 className="mb-2 font-semibold text-gray-800">{selectedApprovalAssignment.workflow_step_name}</h3>
            <p className="text-sm text-gray-600">
              Assignee: <strong>{selectedApprovalAssignment.assignee_name}</strong> • {selectedApprovalAssignment.assignee_role}
            </p>
            <p className="mt-1 text-sm text-gray-600">
              Status: <strong>{selectedApprovalAssignment.status}</strong> • Due: {selectedApprovalAssignment.due_at ?? "-"}
            </p>
            {isOverrideAction ? (
              <p className="mt-3 text-sm text-amber-900">
                Override mode is required for this assignment. Add a reason so the override is captured in the approval history and audit trail.
              </p>
            ) : null}
          </div>
          <div className="space-y-4">
            <div>
              <label htmlFor={actionFieldId} className="mb-2 block text-sm font-medium text-gray-700">Action *</label>
              <select
                id={actionFieldId}
                data-testid="submission-approval-action"
                value={approvalFormData.action}
                onChange={(event) =>
                  onApprovalFormChange({
                    action: event.target.value as ApprovalFormData["action"],
                  })
                }
                aria-describedby={actionFieldHelpId}
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              >
                {APPROVAL_ACTION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p id={actionFieldHelpId} className="mt-2 text-sm text-gray-500">
                {selectedApprovalAction.description}
              </p>
            </div>
            <label htmlFor={commentsFieldId} className="block text-sm font-medium text-gray-700">
              Comments
              <textarea
                id={commentsFieldId}
                data-testid="submission-approval-comments"
                value={approvalFormData.comments}
                onChange={(event) => onApprovalFormChange({ comments: event.target.value })}
                rows={4}
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                placeholder="Add reviewer context, evidence, or instructions..."
              />
            </label>
            {isOverrideAction ? (
              <label htmlFor={overrideReasonFieldId} className="block text-sm font-medium text-gray-700">
                Override Reason *
                <textarea
                  id={overrideReasonFieldId}
                  data-testid="submission-approval-override-reason"
                  value={approvalFormData.override_reason}
                  onChange={(event) =>
                    onApprovalFormChange({ override_reason: event.target.value })
                  }
                  required
                  rows={3}
                  className="mt-1 w-full rounded-md border border-amber-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  placeholder="Explain why this approval is being overridden."
                />
              </label>
            ) : null}
            {requiresTargets ? (
              <label htmlFor={targetsFieldId} className="block text-sm font-medium text-gray-700">
                {targetLabel} *
                <textarea
                  id={targetsFieldId}
                  data-testid="submission-approval-targets"
                  value={approvalFormData.target_rows}
                  onChange={(event) =>
                    onApprovalFormChange({ target_rows: event.target.value })
                  }
                  required
                  rows={4}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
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
              className="rounded-md bg-[var(--primary)] px-6 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
            >
              {isOverrideAction ? `Record ${selectedApprovalAction.label} Override` : `Submit ${selectedApprovalAction.label}`}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
