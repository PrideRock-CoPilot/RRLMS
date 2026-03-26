/**
 * Breadcrumbs: src > app > features > approval-inbox > ApprovalInboxTable
 * Purpose: Render Approval Inbox runtime rows without keeping the native assignment table markup in the route file.
 * Public contract: Exports the table component used by the Approval Inbox route.
 */
import { Link } from "react-router";
import { Eye } from "lucide-react";

import { TableSkeleton } from "../../components/ui/skeleton";
import {
  formatApprovalRuntimeValue,
  getApprovalAssignmentStatusBadge,
  getApprovalDueBadge,
  getApprovalDueSlaStatus,
} from "../../lib/approvalRuntimeDisplay";
import { displayWorkflowState, type PendingApprovalItem } from "../../lib/rrlmsModels";

type ApprovalInboxTableProps = {
  items: PendingApprovalItem[];
  isLoading: boolean;
};

// Section: approval inbox runtime table

export function ApprovalInboxTable({
  items,
  isLoading,
}: ApprovalInboxTableProps) {
  return (
    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full">
          <caption className="sr-only">
            Approval inbox assignments with submission details, group ownership, due timing, runtime status, and review actions.
          </caption>
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Submission</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Approval Group</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Assignment</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Due</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Runtime</th>
              <th scope="col" className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-6 py-2">
                  <TableSkeleton rows={6} columns={6} />
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                  No current approval steps matched this view.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr
                  key={item.id}
                  className={
                    getApprovalDueSlaStatus(item.due_at) === "OVERDUE"
                      ? "bg-red-50 hover:bg-red-100/40"
                      : "hover:bg-gray-50"
                  }
                >
                  <th scope="row" className="px-4 py-4 text-left text-sm">
                    <div className="font-medium text-gray-900">{item.submission_id}</div>
                    <div className="text-xs text-gray-500">{item.report_name}</div>
                    <div className="text-xs text-gray-500">
                      {item.payor} • {item.state} • {item.lob}
                    </div>
                  </th>
                  <td className="px-4 py-4 text-sm text-gray-700">
                    <div>{item.workflow_step_name}</div>
                    <div className="text-xs text-gray-500">
                      {formatApprovalRuntimeValue(item.group_mode)} • {formatApprovalRuntimeValue(item.group_status)}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">
                    <div>{item.assignee_name}</div>
                    <div className="text-xs text-gray-500">{item.assignee_role}</div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-700">
                    <div>{item.due_at ?? "-"}</div>
                    <div className="text-xs text-gray-500">State due: {item.submission_due_to_state}</div>
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${getApprovalAssignmentStatusBadge(item.assignment_status).className}`}
                    >
                      {getApprovalAssignmentStatusBadge(item.assignment_status).label}
                    </span>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${getApprovalDueBadge(item.due_at).className}`}>
                        {getApprovalDueBadge(item.due_at).label}
                      </span>
                      {item.is_escalated ? (
                        <span className="rounded-full bg-purple-100 px-2 py-1 text-xs font-semibold text-purple-800">
                          Escalated
                        </span>
                      ) : null}
                      {item.is_delegated ? (
                        <span className="rounded-full bg-sky-100 px-2 py-1 text-xs font-semibold text-sky-800">
                          Delegated
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-2 text-xs text-gray-500">
                      Reminders: {item.reminder_count} • Review link: {item.review_link_status}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right text-sm">
                    <Link
                      to={`/submission/${item.submission_record_id}`}
                      className="inline-flex items-center gap-1.5 rounded bg-[var(--primary)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--primary)]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Review Assignment
                    </Link>
                    <div className="mt-2 text-xs text-gray-500">
                      {displayWorkflowState(item.workflow_state)}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
