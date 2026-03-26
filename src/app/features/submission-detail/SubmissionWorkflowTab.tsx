/**
 * Breadcrumbs: src > app > features > submission-detail > submission workflow tab
 * Purpose: Render the native approval runtime tab without keeping group, assignment, and action markup in the route.
 * Public contract: Exports the workflow tab component for the submission detail feature.
 */
import type { ReactNode } from "react";
import { BellRing, GitBranch, History } from "lucide-react";

import {
  formatApprovalRuntimeValue,
  getApprovalAssignmentStatusBadge,
  getApprovalDueBadge,
  getApprovalGroupStatusBadge,
  isApprovalAssignmentActionable,
} from "../../lib/approvalRuntimeDisplay";
import {
  displayWorkflowState,
  type SubmissionApprovalAction,
  type SubmissionApprovalAssignment,
  type SubmissionApprovalGroup,
  type SubmissionDetailData,
} from "../../lib/rrlmsModels";
import {
  EmptyPanelState,
  getWorkflowStateColor,
  type SlaBadge,
  SectionPanel,
} from "./submissionDetailUi";

type SubmissionWorkflowTabProps = {
  submission: SubmissionDetailData["submission"];
  approvalGroups: SubmissionApprovalGroup[];
  approvalAssignments: SubmissionApprovalAssignment[];
  approvalActions: SubmissionApprovalAction[];
  pendingApprovalCount: number;
  currentApprovalAssignment: SubmissionApprovalAssignment | null;
  overallSlaBadge: SlaBadge;
  commentsPanel: ReactNode;
  onReviewApproval: (assignment: SubmissionApprovalAssignment) => void;
  onRemindApproval: (assignmentId: string) => void;
};

export function SubmissionWorkflowTab({
  submission,
  approvalGroups,
  approvalAssignments,
  approvalActions,
  pendingApprovalCount,
  currentApprovalAssignment,
  overallSlaBadge,
  commentsPanel,
  onReviewApproval,
  onRemindApproval,
}: SubmissionWorkflowTabProps) {
  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(24rem,1fr)]">
      {/* Section: approval runtime groups */}
      <SectionPanel
        title="Approval Runtime"
        icon={<GitBranch className="h-5 w-5 text-[var(--primary)]" />}
        description="Track approval groups, actionable assignments, reminder state, and immutable review actions."
      >
        {approvalGroups.length === 0 ? (
          <EmptyPanelState message="No native approval groups were returned for this submission." />
        ) : (
          <div className="space-y-3">
            {approvalGroups.map((group) => (
              <ApprovalGroupCard
                key={group.id}
                group={group}
                assignments={approvalAssignments.filter(
                  (assignment) => assignment.group_id === group.id,
                )}
                onReviewApproval={onReviewApproval}
                onRemindApproval={onRemindApproval}
              />
            ))}
          </div>
        )}
      </SectionPanel>

      {/* Section: runtime summary panels */}
      <div className="space-y-6">
        <SectionPanel
          title="Runtime Snapshot"
          icon={<GitBranch className="h-5 w-5 text-[var(--primary)]" />}
          description="Review the active approval owner, due dates, and operational load next to the runtime state."
        >
          <div className="space-y-4 text-sm text-gray-700">
            <div className="rounded-lg bg-slate-50 px-4 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getWorkflowStateColor(submission.workflow_state)}`}>
                  {displayWorkflowState(submission.workflow_state)}
                </span>
                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${overallSlaBadge.className}`}>
                  {overallSlaBadge.label}
                </span>
              </div>
              <div className="mt-3 space-y-1.5 text-sm text-gray-600">
                <p>Current Step: {submission.current_step_name || displayWorkflowState(submission.workflow_state)}</p>
                <p>Current Owner: {submission.current_owner_name || submission.assigned_analyst || "-"}</p>
                <p>Next Due: {submission.next_due_at ?? submission.due_to_state}</p>
              </div>
            </div>

            <div className="grid gap-3">
              <SnapshotCard label="Pending Approvals" value={String(pendingApprovalCount)} />
              <SnapshotCard label="Current Owner Role" value={submission.current_owner_role || "Assigned analyst"} />
              <SnapshotCard label="Approval Groups" value={String(approvalGroups.length)} />
              <SnapshotCard label="Open Tasks / Alerts" value={`${submission.open_task_count} / ${submission.alert_count}`} />
            </div>

            {currentApprovalAssignment ? (
              <div className="rounded-lg border border-[var(--brand-border)] bg-[color:var(--brand-surface)] p-4">
                <div className="flex flex-col gap-3">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-[var(--primary)]">Current Approval Assignment</div>
                    <div className="mt-1 font-semibold text-gray-900">{currentApprovalAssignment.workflow_step_name}</div>
                    <div className="mt-1 text-sm text-gray-600">{currentApprovalAssignment.assignee_name} / {currentApprovalAssignment.assignee_role}</div>
                    <div className="mt-1 text-sm text-gray-600">Due: {currentApprovalAssignment.due_at ?? "-"}</div>
                  </div>
                  {currentApprovalAssignment.can_take_action || currentApprovalAssignment.can_send_reminder ? (
                    <div className="flex flex-wrap gap-2">
                      {currentApprovalAssignment.can_take_action ? (
                        <button
                          onClick={() => onReviewApproval(currentApprovalAssignment)}
                          className="w-fit rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[color:var(--brand-header-start)]"
                        >
                          {approvalActionButtonLabel(currentApprovalAssignment)} Current Assignment
                        </button>
                      ) : null}
                      {currentApprovalAssignment.can_send_reminder ? (
                        <button
                          onClick={() => onRemindApproval(currentApprovalAssignment.id)}
                          className="w-fit rounded-md border border-[var(--ring)] px-4 py-2 text-sm font-medium text-[var(--primary)] hover:bg-[color:var(--brand-page-alt)]"
                        >
                          Send Reminder
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : (
              <EmptyPanelState message="No current approval assignment requires action." />
            )}
          </div>
        </SectionPanel>

        <SectionPanel
          title="Action Timeline"
          icon={<History className="h-5 w-5 text-[var(--primary)]" />}
          description="Review the immutable assignment action history recorded by the runtime."
        >
          {approvalActions.length === 0 ? (
            <EmptyPanelState message="No approval actions have been recorded yet." />
          ) : (
            <div className="space-y-3">
              {approvalActions.map((action) => (
                <div key={action.id} className="rounded-lg border border-gray-200 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="font-medium text-gray-900">
                        {formatApprovalRuntimeValue(action.action_type)}
                      </div>
                      {action.metadata_json.override_mode ? (
                        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
                          Override
                        </span>
                      ) : null}
                    </div>
                    <div className="text-xs text-gray-500">{action.created_at}</div>
                  </div>
                  <div className="mt-1 text-sm text-gray-600">
                    {action.actor_name} / {action.actor_role}
                  </div>
                  {action.comments ? (
                    <div className="mt-2 rounded bg-gray-50 px-3 py-2 text-sm text-gray-700">
                      {action.comments}
                    </div>
                  ) : null}
                  {typeof action.metadata_json.override_reason === "string" &&
                  action.metadata_json.override_reason.trim() !== "" ? (
                    <div className="mt-2 rounded bg-amber-50 px-3 py-2 text-sm text-amber-900">
                      Override reason: {action.metadata_json.override_reason}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </SectionPanel>

        {commentsPanel}
      </div>
    </div>
  );
}

// Section: approval runtime cards

function ApprovalGroupCard({
  group,
  assignments,
  onReviewApproval,
  onRemindApproval,
}: {
  group: SubmissionApprovalGroup;
  assignments: SubmissionApprovalAssignment[];
  onReviewApproval: (assignment: SubmissionApprovalAssignment) => void;
  onRemindApproval: (assignmentId: string) => void;
}) {
  const groupStatus = getApprovalGroupStatusBadge(group.status);
  const dueBadge = getApprovalDueBadge(group.due_at);

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-gray-900">{group.workflow_step_name}</h3>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${groupStatus.className}`}>
              {groupStatus.label}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              {formatApprovalRuntimeValue(group.approval_mode)}
            </span>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${dueBadge.className}`}>
              {dueBadge.label}
            </span>
          </div>
          <div className="mt-2 text-sm text-gray-600">
            {group.group_label || group.group_key} • Minimum approvals: {group.minimum_approvals}
          </div>
          <div className="mt-1 text-sm text-gray-600">
            Due: {group.due_at ?? "-"} • Activated: {group.activated_at ?? "-"}
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {assignments.length === 0 ? (
          <EmptyPanelState message="No assignments were returned for this approval group." />
        ) : (
          assignments
            .sort((left, right) => left.assignment_order - right.assignment_order)
            .map((assignment) => (
              <ApprovalAssignmentCard
                key={assignment.id}
                assignment={assignment}
                onReviewApproval={onReviewApproval}
                onRemindApproval={onRemindApproval}
              />
            ))
        )}
      </div>
    </div>
  );
}

// Section: assignment cards

function ApprovalAssignmentCard({
  assignment,
  onReviewApproval,
  onRemindApproval,
}: {
  assignment: SubmissionApprovalAssignment;
  onReviewApproval: (assignment: SubmissionApprovalAssignment) => void;
  onRemindApproval: (assignmentId: string) => void;
}) {
  const statusBadge = getApprovalAssignmentStatusBadge(assignment.status);
  const dueBadge = getApprovalDueBadge(assignment.due_at);

  return (
    <div
      data-testid={`submission-approval-${assignment.id}`}
      className={`rounded-lg border p-4 ${
        isApprovalAssignmentActionable(assignment.status)
          ? "border-[var(--brand-border)] bg-[color:var(--brand-surface)]"
          : "border-gray-200 bg-gray-50"
      }`}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-gray-900">
              #{assignment.assignment_order} {assignment.assignee_name}
            </span>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadge.className}`}>
              {statusBadge.label}
            </span>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${dueBadge.className}`}>
              {dueBadge.label}
            </span>
            {assignment.delegated_from_assignment_id ? (
              <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-800">
                Delegated
              </span>
            ) : null}
            {assignment.escalated_at ? (
              <span className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-semibold text-purple-800">
                Escalated
              </span>
            ) : null}
          </div>
          <div className="mt-2 grid gap-1 text-sm text-gray-600 sm:grid-cols-2">
            <p>{assignment.assignee_role}</p>
            <p>Due: {assignment.due_at ?? "-"}</p>
            <p>Reminder count: {assignment.reminder_count}</p>
            <p>Review link: {assignment.review_link_token_id ? "Issued" : "Missing"}</p>
            {assignment.resolved_action ? (
              <p className="sm:col-span-2">
                Resolved by {formatApprovalRuntimeValue(assignment.resolved_action)} on {assignment.resolved_at ?? "-"}
              </p>
            ) : null}
          </div>
          {assignment.resolved_comments ? (
            <div className="mt-2 rounded-md bg-white px-3 py-2 text-sm italic text-gray-700">
              {assignment.resolved_comments}
            </div>
          ) : null}
        </div>

        {assignment.can_take_action || assignment.can_send_reminder ? (
          <div className="flex flex-wrap gap-2">
            {assignment.can_take_action ? (
              <button
                onClick={() => onReviewApproval(assignment)}
                className="rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[color:var(--brand-header-start)]"
              >
                {approvalActionButtonLabel(assignment)}
              </button>
            ) : null}
            {assignment.can_send_reminder ? (
              <button
                onClick={() => onRemindApproval(assignment.id)}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--ring)] px-4 py-2 text-sm font-medium text-[var(--primary)] hover:bg-[color:var(--brand-page-alt)]"
              >
                <BellRing className="h-4 w-4" />
                Remind
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function approvalActionButtonLabel(assignment: SubmissionApprovalAssignment) {
  return assignment.action_mode === "OVERRIDE" ? "Override" : "Review";
}

function SnapshotCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-gray-200 px-4 py-3">
      <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</div>
      <div className="mt-1 font-medium text-gray-900">{value}</div>
    </div>
  );
}
