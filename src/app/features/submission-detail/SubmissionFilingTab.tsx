/**
 * Breadcrumbs: src > app > features > submission-detail > submission filing tab
 * Purpose: Render filing history, lifecycle status, and submission action workflows.
 * Public contract: Exports the filing tab component for the submission detail feature.
 */
import type { FormEvent, ReactNode } from "react";
import { AlertCircle, Clock } from "lucide-react";

import type {
  SubmissionActionRecord,
  SubmissionDetailData,
} from "../../lib/rrlmsModels";
import {
  EmptyPanelState,
  type SlaBadge,
  SectionPanel,
} from "./submissionDetailUi";
import type {
  SubmissionActionFormState,
  SubmissionActionOption,
} from "./submissionDetailModels";

type SubmissionFilingTabProps = {
  submission: SubmissionDetailData["submission"];
  actions: SubmissionActionRecord[];
  latestSubmissionAction: SubmissionActionRecord | null;
  submissionSlaBadge: SlaBadge;
  submissionActionOptions: SubmissionActionOption[];
  submissionActionForm: SubmissionActionFormState;
  selectedSubmissionAction: SubmissionActionOption;
  commentsPanel: ReactNode;
  onSubmissionActionFormChange: (patch: Partial<SubmissionActionFormState>) => void;
  onSubmitSubmissionAction: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  onOpenRelatedSubmission: (submissionId: string) => void;
  formatSubmissionActionLabel: (actionType: string) => string;
  getSubmissionActionBadgeClass: (actionType: string) => string;
};

// Section: filing history and action form

export function SubmissionFilingTab({
  submission,
  actions,
  latestSubmissionAction,
  submissionSlaBadge,
  submissionActionOptions,
  submissionActionForm,
  selectedSubmissionAction,
  commentsPanel,
  onSubmissionActionFormChange,
  onSubmitSubmissionAction,
  onOpenRelatedSubmission,
  formatSubmissionActionLabel,
  getSubmissionActionBadgeClass,
}: SubmissionFilingTabProps) {
  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(22rem,1fr)]">
      <SectionPanel
        title="Lifecycle History"
        icon={<Clock className="h-5 w-5 text-[#2d8b5f]" />}
        description="A structured ledger of external submission and reopen events for this submission."
      >
        {actions.length === 0 ? (
          <EmptyPanelState message="No lifecycle actions have been recorded for this submission yet." />
        ) : (
          <div className="space-y-3">
            {actions.map((action) => {
              const relatedSubmissionId =
                typeof action.metadata_json.related_submission_id === "string"
                  ? action.metadata_json.related_submission_id
                  : "";
              const relatedSubmissionDisplayId =
                typeof action.metadata_json.related_submission_display_id === "string"
                  ? action.metadata_json.related_submission_display_id
                  : relatedSubmissionId;

              return (
                <div key={action.id} className="rounded-lg border border-gray-200 p-4">
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getSubmissionActionBadgeClass(
                          action.action_type,
                        )}`}
                      >
                        {formatSubmissionActionLabel(action.action_type)}
                      </span>
                      <span className="text-xs text-gray-500">
                        {action.effective_date || action.created_at}
                      </span>
                      <span className="text-xs text-gray-500">by {action.created_by}</span>
                    </div>

                    {action.reason ? (
                      <div className="text-sm font-medium text-gray-800">{action.reason}</div>
                    ) : null}

                    {action.comments ? (
                      <div className="rounded-md bg-slate-50 px-3 py-2 text-sm text-gray-700">
                        {action.comments}
                      </div>
                    ) : null}

                    {relatedSubmissionId ? (
                      <button
                        type="button"
                        onClick={() => onOpenRelatedSubmission(relatedSubmissionId)}
                        className="w-fit text-sm font-medium text-blue-700 hover:text-blue-900"
                      >
                        Open related submission: {relatedSubmissionDisplayId}
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionPanel>

      <div className="space-y-6">
        <SectionPanel
          title="Filing Snapshot"
          icon={<AlertCircle className="h-5 w-5 text-[#2d8b5f]" />}
          description="Track the external filing state, next regulator milestone, and the latest recorded event."
        >
          <div className="space-y-3 text-sm text-gray-700">
            <div className="rounded-lg bg-slate-50 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${submissionSlaBadge.className}`}
                >
                  {submissionSlaBadge.label}
                </span>
                <span className="inline-flex rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  {submission.status}
                </span>
              </div>
            </div>
            <div className="rounded-lg border border-gray-200 px-4 py-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Due to State
              </div>
              <div className="mt-1 font-medium text-gray-900">{submission.due_to_state}</div>
            </div>
            <div className="rounded-lg border border-gray-200 px-4 py-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Submitted Date
              </div>
              <div className="mt-1 font-medium text-gray-900">
                {submission.submitted_date || "Not submitted"}
              </div>
            </div>
            <div className="rounded-lg border border-gray-200 px-4 py-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Latest Lifecycle Event
              </div>
              <div className="mt-1 font-medium text-gray-900">
                {latestSubmissionAction
                  ? formatSubmissionActionLabel(latestSubmissionAction.action_type)
                  : "No recorded lifecycle event"}
              </div>
              {latestSubmissionAction ? (
                <div className="mt-1 text-xs text-gray-500">
                  {latestSubmissionAction.effective_date || latestSubmissionAction.created_at} /{" "}
                  {latestSubmissionAction.created_by}
                </div>
              ) : null}
            </div>
          </div>
        </SectionPanel>

        <SectionPanel
          title="Submission Actions"
          icon={<AlertCircle className="h-5 w-5 text-[#2d8b5f]" />}
          description="Track the external filing lifecycle, reopen returned work, and record operational actions on the same submission."
        >
          <form onSubmit={(event) => void onSubmitSubmissionAction(event)} className="space-y-4">
            <div>
              <label
                htmlFor="submission-action-select"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Action
              </label>
              <select
                id="submission-action-select"
                value={submissionActionForm.action}
                onChange={(event) =>
                  onSubmissionActionFormChange({ action: event.target.value })
                }
                data-testid="submission-action-select"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              >
                {submissionActionOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <div className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-xs text-gray-600">
                {selectedSubmissionAction.description}
              </div>
            </div>

            {selectedSubmissionAction.requiresEffectiveDate ? (
              <div>
                <label
                  htmlFor="submission-action-effective-date"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  {selectedSubmissionAction.effectiveDateLabel || "Effective Date"}
                </label>
                <input
                  id="submission-action-effective-date"
                  type="date"
                  value={submissionActionForm.effective_date}
                  onChange={(event) =>
                    onSubmissionActionFormChange({ effective_date: event.target.value })
                  }
                  data-testid="submission-action-effective-date"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                />
              </div>
            ) : null}

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Reason</label>
              <input
                type="text"
                value={submissionActionForm.reason}
                onChange={(event) =>
                  onSubmissionActionFormChange({ reason: event.target.value })
                }
                data-testid="submission-action-reason"
                placeholder="Provide a concise reason..."
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Comments</label>
              <textarea
                value={submissionActionForm.comments}
                onChange={(event) =>
                  onSubmissionActionFormChange({ comments: event.target.value })
                }
                data-testid="submission-action-comments"
                rows={3}
                placeholder="Add action details for the audit trail..."
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              />
            </div>

            <button
              type="submit"
              data-testid="submission-action-submit"
              className="rounded-md bg-[#2d8b5f] px-4 py-2 text-sm font-medium text-white hover:bg-[#3d9b6f]"
            >
              Apply Action
            </button>
          </form>
        </SectionPanel>

        {commentsPanel}
      </div>
    </div>
  );
}
