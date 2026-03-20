/**
 * Breadcrumbs: src > app > pages > ApprovalInbox
 * Purpose: Orchestrate the ApprovalInbox page without burying domain logic in JSX.
 * Public contract: Exports the route-level page component for this feature.
 */
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Eye, Search } from "lucide-react";

import {
  formatApprovalRuntimeValue,
  getApprovalAssignmentStatusBadge,
  getApprovalDueBadge,
  getApprovalDueSlaStatus,
} from "../lib/approvalRuntimeDisplay";
import { fetchPendingApprovals } from "../lib/rrlmsApi";
import { displayWorkflowState, type PendingApprovalItem } from "../lib/rrlmsModels";

export function ApprovalInbox() {
  const [items, setItems] = useState<PendingApprovalItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    fetchPendingApprovals()
      .then((data) => {
        if (!isMounted) {
          return;
        }
        setItems(data);
      })
      .catch((error: Error) => {
        if (!isMounted) {
          return;
        }
        setErrorMessage(error.message);
      })
      .finally(() => {
        if (!isMounted) {
          return;
        }
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        if (searchTerm === "") {
          return true;
        }
        const query = searchTerm.toLowerCase();
        return (
          item.submission_id.toLowerCase().includes(query) ||
          item.report_name.toLowerCase().includes(query) ||
          item.workflow_step_name.toLowerCase().includes(query) ||
          item.assignee_name.toLowerCase().includes(query)
        );
      }),
    [items, searchTerm],
  );
  const overdueCount = filteredItems.filter(
    (item) => getApprovalDueSlaStatus(item.due_at) === "OVERDUE",
  ).length;
  const atRiskCount = filteredItems.filter(
    (item) => getApprovalDueSlaStatus(item.due_at) === "AT_RISK",
  ).length;

  return (
    <div className="bg-[#e8f5f0] p-6">
      <div className="mb-6">
        <h1 className="mb-2 text-3xl font-bold text-gray-800">Approval Inbox</h1>
        <p className="text-gray-600">Review only the current approval steps assigned to the active actor.</p>
      </div>

      {errorMessage && (
        <div className="mb-4 rounded bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">Pending Approvals</div>
          <div className="mt-1 text-2xl font-bold text-[#2d8b5f]">{filteredItems.length}</div>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">Overdue</div>
          <div className="mt-1 text-2xl font-bold text-red-600">
            {overdueCount}
          </div>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">At Risk</div>
          <div className="mt-1 text-2xl font-bold text-amber-600">
            {atRiskCount}
          </div>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">Submission Alerts</div>
          <div className="mt-1 text-2xl font-bold text-gray-800">
            {filteredItems.reduce((total, item) => total + item.alert_count, 0)}
          </div>
        </div>
      </div>

      <div className="mb-6 rounded-lg bg-white p-4 shadow-sm">
        <div className="relative max-w-xl">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by submission, report, step, or approver..."
            className="w-full rounded-md border border-gray-300 py-2 pl-10 pr-4 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-lg bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Submission</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Approval Group</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Assignment</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Due</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Runtime</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    Loading approval inbox...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No current approval steps matched this view.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className={
                      getApprovalDueSlaStatus(item.due_at) === "OVERDUE"
                        ? "bg-red-50 hover:bg-red-100/40"
                        : "hover:bg-gray-50"
                    }
                  >
                    <td className="px-4 py-4 text-sm">
                      <div className="font-medium text-gray-900">{item.submission_id}</div>
                      <div className="text-xs text-gray-500">{item.report_name}</div>
                      <div className="text-xs text-gray-500">
                        {item.payor} • {item.state} • {item.lob}
                      </div>
                    </td>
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
                        className="inline-flex items-center gap-1.5 rounded bg-blue-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600"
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
    </div>
  );
}
