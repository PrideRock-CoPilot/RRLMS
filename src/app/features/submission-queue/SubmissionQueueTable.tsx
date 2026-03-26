/**
 * Breadcrumbs: src > app > features > submission-queue > SubmissionQueueTable
 * Purpose: Render the submission queue results table outside the tracked route orchestrator.
 * Public contract: Exports the table component used by the tracked SubmissionQueue page.
 */

import { Link } from "react-router";

import {
  displayWorkflowState,
  formatReportingPeriod,
  type SubmissionListItem,
} from "../../lib/rrlmsModels";
import {
  formatSlaStatus,
  getSlaBadgeClass,
  getSubmissionOverallSlaStatus,
  isSubmissionAtRisk,
  isSubmissionOverdue,
} from "../../lib/submissionSla";
import { TableSkeleton } from "../../components/ui/skeleton";

type SubmissionQueueTableProps = {
  submissions: SubmissionListItem[];
  isLoading: boolean;
};

export function SubmissionQueueTable({
  submissions,
  isLoading,
}: SubmissionQueueTableProps) {
  return (
    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full">
          <caption className="sr-only">
            Submission queue results showing submission ID, reporting period, current workflow step, owner, due date, and SLA status.
          </caption>
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Submission</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Period</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Current Step</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Owner</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Due Date</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-6 py-2">
                  <TableSkeleton rows={8} columns={6} />
                </td>
              </tr>
            ) : submissions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                  No submissions found. Try adjusting your filters.
                </td>
              </tr>
            ) : (
              submissions.map((submission) => {
                const overallSlaStatus = getSubmissionOverallSlaStatus(submission);
                const isOverdue = isSubmissionOverdue(submission);
                const isAtRisk = isSubmissionAtRisk(submission);
                return (
                  <tr
                    key={submission.id}
                    data-testid={`submission-queue-row-${submission.id}`}
                    className={isOverdue ? "bg-red-50 hover:bg-red-100/50" : "hover:bg-gray-50"}
                  >
                    <th scope="row" className="px-4 py-3 text-left text-sm">
                      <Link to={`/submission/${submission.id}`} className="font-medium text-blue-600 hover:text-blue-800 hover:underline">
                        {submission.submission_id}
                      </Link>
                      <div className="mt-0.5 text-xs text-gray-500">{submission.report_name}</div>
                      {submission.lifecycle_flagged ? (
                        <div className="mt-1">
                          <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                            Lifecycle Flag: {submission.lifecycle_flag_reason || "Tracked"}
                          </span>
                        </div>
                      ) : null}
                    </th>
                    <td className="px-4 py-3 text-sm text-gray-700">{formatReportingPeriod(submission)}</td>
                    <td className="px-4 py-3 text-sm">
                      <div className="font-medium text-gray-900">
                        {submission.current_step_name || displayWorkflowState(submission.workflow_state)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {submission.current_owner_name || submission.assigned_analyst || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className={`font-medium ${isOverdue ? "text-red-700" : isAtRisk ? "text-amber-700" : "text-gray-700"}`}>
                        {submission.next_due_at ?? submission.due_to_state}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="space-y-2">
                        <div>
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getSlaBadgeClass(overallSlaStatus)}`}>
                            Overall {formatSlaStatus(overallSlaStatus)}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <StatusRow label="Submission" status={submission.submission_sla_status} />
                          <StatusRow label="Approval" status={submission.approval_sla_status} />
                          <StatusRow label="Task" status={submission.task_sla_status} />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusRow({
  label,
  status,
}: {
  label: string;
  status: SubmissionListItem["submission_sla_status"];
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-20 text-xs text-gray-500">{label}:</span>
      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${getSlaBadgeClass(status)}`}>
        {formatSlaStatus(status)}
      </span>
    </div>
  );
}
