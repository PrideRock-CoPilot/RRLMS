/**
 * Breadcrumbs: src > app > features > submission-detail > submission overview tab
 * Purpose: Render the submission overview tab without inflating the route component.
 * Public contract: Exports the overview tab component for the submission detail feature.
 */
import type { ReactNode } from "react";
import { AlertCircle, FileText } from "lucide-react";

import { displayWorkflowState, formatReportingPeriod, type SubmissionDetailData } from "../../lib/rrlmsModels";
import {
  formatSubmissionActionLabel,
  MetricCard,
  type SlaBadge,
  SectionPanel,
} from "./submissionDetailUi";

type SubmissionOverviewTabProps = {
  submission: SubmissionDetailData["submission"];
  openTaskNames: string[];
  latestSubmissionAction: SubmissionDetailData["actions"][number] | null;
  activeArtifactCount: number;
  approvalSlaBadge: SlaBadge;
  taskSlaBadge: SlaBadge;
  submissionSlaBadge: SlaBadge;
  overallSlaBadge: SlaBadge;
  commentsPanel: ReactNode;
};

export function SubmissionOverviewTab({
  submission,
  openTaskNames,
  latestSubmissionAction,
  activeArtifactCount,
  approvalSlaBadge,
  taskSlaBadge,
  submissionSlaBadge,
  overallSlaBadge,
  commentsPanel,
}: SubmissionOverviewTabProps) {
  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(24rem,1fr)]">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
          <MetricCard label="Current Owner">
            <div className="font-semibold text-gray-900">{submission.current_owner_name || submission.assigned_analyst || "-"}</div>
            <div className="mt-1 text-xs text-gray-500">{submission.current_owner_role || "Assigned analyst"}</div>
          </MetricCard>
          <MetricCard label="Current Step">
            <div className="font-semibold text-gray-900">{submission.current_step_name || displayWorkflowState(submission.workflow_state)}</div>
          </MetricCard>
          <MetricCard label="Next Due">
            <div className="font-semibold text-gray-900">{submission.next_due_at ?? submission.due_to_state}</div>
          </MetricCard>
          <MetricCard label="Approval SLA">
            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${approvalSlaBadge.className}`}>{approvalSlaBadge.label}</span>
          </MetricCard>
          <MetricCard label="Task SLA">
            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${taskSlaBadge.className}`}>{taskSlaBadge.label}</span>
          </MetricCard>
          <MetricCard label="Operational Alerts">
            <div className="font-semibold text-gray-900">{submission.alert_count}</div>
            <div className="mt-1 text-xs text-gray-500">{submission.open_task_count} open tasks</div>
          </MetricCard>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(22rem,1fr)]">
          <SectionPanel
            title="Submission Snapshot"
            icon={<FileText className="h-5 w-5 text-[var(--primary)]" />}
            description="Core filing context, internal due dates, and delivery configuration for this submission."
          >
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: "Coverage", value: `${submission.payor} / ${submission.state} / ${submission.lob}` },
                { label: "Reporting Period", value: formatReportingPeriod(submission) },
                { label: "Layout Version", value: submission.layout_version || "Not assigned" },
                { label: "Report Format", value: submission.report_format || "Not selected" },
                { label: "Due to State", value: submission.due_to_state },
                { label: "Due to Plan", value: submission.due_to_plan },
                { label: "Internal Data Ready", value: submission.internal_data_ready },
                { label: "Submitted Date", value: submission.submitted_date || "Not submitted" },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-gray-200 px-4 py-3">
                  <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">{item.label}</div>
                  <div className="mt-1 font-medium text-gray-900">{item.value}</div>
                </div>
              ))}
            </div>
          </SectionPanel>

          <SectionPanel
            title="Operational Signals"
            icon={<AlertCircle className="h-5 w-5 text-[var(--primary)]" />}
            description="Keep ownership, risk, and lifecycle markers visible without scanning the full record."
          >
            <div className="space-y-3 text-sm text-gray-700">
              <div className="rounded-lg bg-slate-50 px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${submissionSlaBadge.className}`}>Submission SLA: {submissionSlaBadge.label}</span>
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${overallSlaBadge.className}`}>Overall: {overallSlaBadge.label}</span>
                </div>
                <p className="mt-2 text-sm text-gray-600">Status: {submission.status}</p>
              </div>

              <div className="grid gap-3">
                <SignalCard label="Current Step" value={submission.current_step_name || displayWorkflowState(submission.workflow_state)} />
                <SignalCard label="Next Due" value={submission.next_due_at ?? submission.due_to_state} />
                <SignalCard
                  label="Workflow Load"
                  value={`${submission.pending_approval_count} pending approvals`}
                  detail={`${submission.open_task_count} open tasks / ${activeArtifactCount} active artifacts`}
                />
                {openTaskNames.length > 0 ? (
                  <SignalCard
                    label="Open Tasks"
                    value={openTaskNames[0]}
                    detail={openTaskNames.slice(1).join(" / ") || undefined}
                  />
                ) : null}
                <SignalCard
                  label="Lifecycle Flag"
                  value={submission.lifecycle_flagged ? submission.lifecycle_flag_reason || "Tracked" : "No active lifecycle flag"}
                />
              </div>

              {latestSubmissionAction ? (
                <div className="rounded-lg border border-gray-200 px-4 py-3">
                  <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">Latest Lifecycle Event</div>
                  <div className="mt-1 font-medium text-gray-900">{formatSubmissionActionLabel(latestSubmissionAction.action_type)}</div>
                  <div className="mt-1 text-xs text-gray-500">{latestSubmissionAction.effective_date || latestSubmissionAction.created_at} / {latestSubmissionAction.created_by}</div>
                </div>
              ) : null}
            </div>
          </SectionPanel>
        </div>
      </div>

      {commentsPanel}
    </div>
  );
}

function SignalCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="rounded-lg border border-gray-200 px-4 py-3">
      <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</div>
      <div className="mt-1 font-medium text-gray-900">{value}</div>
      {detail ? <div className="mt-1 text-xs text-gray-500">{detail}</div> : null}
    </div>
  );
}
