/**
 * Breadcrumbs: src > app > features > submission-detail > submission detail header
 * Purpose: Render the sticky submission detail header, summary cards, and tab navigation.
 * Public contract: Exports the header component used by the submission detail route.
 */
import { ArrowLeft, CheckCheck, FileText, GitBranch, MessageSquare, Send } from "lucide-react";

import { displayWorkflowState, formatReportingPeriod, type SubmissionDetailData } from "../../lib/rrlmsModels";
import type { SlaBadge } from "./submissionDetailUi";
import { getWorkflowStateColor } from "./submissionDetailUi";
import type { SubmissionDetailTab } from "./submissionDetailModels";

type SubmissionDetailHeaderProps = {
  submission: SubmissionDetailData["submission"];
  activeTab: SubmissionDetailTab;
  pendingApprovalCount: number;
  actionCount: number;
  commentCount: number;
  overallSlaBadge: SlaBadge;
  onBack: () => void;
  onTabChange: (tab: SubmissionDetailTab) => void;
};

const TABS: Array<{
  id: SubmissionDetailTab;
  name: string;
  icon: typeof FileText;
}> = [
  { id: "overview", name: "Overview", icon: FileText },
  { id: "workflow", name: "Workflow", icon: GitBranch },
  { id: "work-items", name: "Work Items", icon: CheckCheck },
  { id: "filing", name: "Filing", icon: Send },
  { id: "activity", name: "Activity", icon: MessageSquare },
];

export function SubmissionDetailHeader({
  submission,
  activeTab,
  pendingApprovalCount,
  actionCount,
  commentCount,
  overallSlaBadge,
  onBack,
  onTabChange,
}: SubmissionDetailHeaderProps) {
  return (
    <div className="sticky top-0 z-20 bg-white shadow-sm">
      <div className="mx-auto max-w-[96rem] px-6 py-4">
        <button onClick={onBack} className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-800">
          <ArrowLeft className="h-4 w-4" />
          Back to Submission Queue
        </button>

        <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">Submission Detail</p>
              <h1 className="mt-2 text-2xl font-bold text-gray-800">{submission.report_name}</h1>
              <p className="mt-1 text-sm text-gray-600">Submission ID: {submission.submission_id}</p>
            </div>

            <div className="flex flex-wrap gap-2 text-sm text-gray-600">
              <span className="rounded-full bg-slate-100 px-3 py-1.5">{submission.payor} / {submission.state} / {submission.lob}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5">Period: {formatReportingPeriod(submission)}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5">Layout: <span className="font-semibold text-purple-700">{submission.layout_version || "Not assigned"}</span></span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5">Format: {submission.report_format || "Not selected"}</span>
              {submission.lifecycle_flagged ? (
                <span className="rounded-full bg-amber-100 px-3 py-1.5 font-semibold text-amber-800">
                  Lifecycle Flag: {submission.lifecycle_flag_reason || "Tracked"}
                </span>
              ) : null}
            </div>
          </div>

          <div className="grid w-full max-w-xl gap-3 sm:grid-cols-2 xl:w-[30rem]">
            <div className="rounded-lg border border-gray-200 bg-slate-50 px-4 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getWorkflowStateColor(submission.workflow_state)}`}>
                  {displayWorkflowState(submission.workflow_state)}
                </span>
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${overallSlaBadge.className}`}>
                  {overallSlaBadge.label}
                </span>
              </div>
              <div className="mt-3 space-y-1.5 text-sm text-gray-600">
                <p>Next Due: {submission.next_due_at ?? submission.due_to_state}</p>
                <p>Current Step: {submission.current_step_name || displayWorkflowState(submission.workflow_state)}</p>
                <p>Status: {submission.status}</p>
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white px-4 py-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">Current Owner</div>
              <div className="mt-1 text-sm font-semibold text-gray-900">{submission.current_owner_name || submission.assigned_analyst || "-"}</div>
              <div className="mt-1 text-xs text-gray-500">{submission.current_owner_role || "Assigned analyst"}</div>
              <div className="mt-3 text-xs text-gray-500">{submission.pending_approval_count} pending approvals / {submission.open_task_count} open tasks / {submission.alert_count} alerts</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[96rem] px-6">
        <div className="flex gap-1 overflow-x-auto border-b border-gray-200">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const badge =
              tab.id === "workflow"
                ? pendingApprovalCount
                : tab.id === "work-items"
                  ? submission.open_task_count
                  : tab.id === "filing"
                    ? actionCount
                    : tab.id === "activity"
                      ? commentCount
                      : 0;

            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                data-testid={`submission-detail-tab-${tab.id}`}
                className={`relative flex items-center gap-2 whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors ${activeTab === tab.id ? "border-b-2 border-[var(--primary)] bg-[color:var(--brand-surface)] text-[var(--primary)]" : "text-gray-600 hover:bg-gray-50 hover:text-gray-800"}`}
              >
                <Icon className="h-4 w-4" />
                {tab.name}
                {badge > 0 ? <span className="ml-1 rounded-full bg-[var(--primary)] px-1.5 py-0.5 text-xs text-white">{badge}</span> : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
