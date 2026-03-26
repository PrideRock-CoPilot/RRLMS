/**
 * Breadcrumbs: src > app > pages > Dashboard
 * Purpose: Orchestrate the Dashboard page without burying domain logic in JSX.
 * Public contract: Exports the route-level page component for this feature.
 */
import { useCallback } from "react";
import { Link } from "react-router";

import { fetchDashboard } from "../lib/rrlmsApi";
import {
  formatApprovalRuntimeValue,
  getApprovalAssignmentStatusBadge,
  getApprovalDueBadge,
} from "../lib/approvalRuntimeDisplay";
import { CardSkeleton, ListSkeleton } from "../components/ui/skeleton";
import type { DashboardData, SlaStatus } from "../lib/rrlmsModels";
import { formatSlaStatus, getSubmissionOverallSlaStatus } from "../lib/submissionSla";
import { useTrackedCachedResource } from "../lib/useTrackedCachedResource";
import { useCurrentAccess } from "../lib/accessPolicy";
import { useStartupData } from "../lib/startupData";

const initialDashboardState: DashboardData = {
  auth: {
    actor_name: "",
    actor_role: "",
    actor_email: "",
    auth_mode: "",
  },
  metrics: {
    my_pending_approvals: 0,
    overdue_approvals: 0,
    overdue_tasks: 0,
    overdue_submissions: 0,
    upcoming_deadlines: 0,
  },
  workload_by_state: [],
  task_backlog_by_state: [],
  pending_approvals: [],
  upcoming_deadlines: [],
};

function getSlaBadgeClass(status: SlaStatus) {
  switch (status) {
    case "OVERDUE":
      return "bg-red-100 text-red-800";
    case "AT_RISK":
      return "bg-amber-100 text-amber-800";
    case "COMPLETED":
      return "bg-green-100 text-green-800";
    case "REJECTED":
      return "bg-slate-200 text-slate-700";
    default:
      return "bg-blue-100 text-blue-800";
  }
}

// Section: dashboard route orchestration

export function Dashboard() {
  const currentAccess = useCurrentAccess();
  const { dashboard: startupDashboard } = useStartupData();
  const loadDashboard = useCallback(() => fetchDashboard(), []);
  const resource = useTrackedCachedResource<DashboardData>({
    cacheKey: "dashboard",
    scenario: "dashboard",
    label: "Loading dashboard...",
    load: loadDashboard,
    initialData: startupDashboard ?? undefined,
  });
  const dashboard = resource.data ?? initialDashboardState;
  const errorMessage = resource.errorMessage;
  const isLoading = resource.isLoading;

  // Identity comes from the access context (pre-fetched during startup) so it
  // renders immediately instead of showing "Unknown (Unscoped)" while the
  // dashboard API call is still in flight.
  const actorName = currentAccess?.actor.actorName || dashboard.auth.actor_name || "Unknown";
  const actorRole = currentAccess?.actor.actorRole || dashboard.auth.actor_role || "Unscoped";

  return (
    <div className="bg-[var(--secondary)] p-6">
      <div className="mb-6 rounded bg-white/70 px-4 py-3">
        <p className="text-sm text-gray-700">
          Authenticated as{" "}
          <span className="font-medium text-[var(--primary)]">
            {actorName} ({actorRole})
          </span>
        </p>
      </div>

      {errorMessage && (
        <div role="alert" className="mb-4 rounded bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <h2 className="mb-6 text-2xl font-semibold text-gray-800">Dashboard</h2>

      {isLoading ? (
        <div className="mb-6 grid gap-4 md:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      ) : (
        <div className="mb-6 grid gap-4 md:grid-cols-5">
          {[
            ["My Pending Approvals", dashboard.metrics.my_pending_approvals, "text-[var(--primary)]"],
            ["Overdue Approvals", dashboard.metrics.overdue_approvals, "text-red-600"],
            ["Overdue Tasks", dashboard.metrics.overdue_tasks, "text-red-600"],
            ["Overdue Submissions", dashboard.metrics.overdue_submissions, "text-red-600"],
            ["Upcoming Deadlines", dashboard.metrics.upcoming_deadlines, "text-amber-600"],
          ].map(([label, value, tone]) => (
            <div key={label} className="rounded-lg bg-white p-5 shadow-sm">
              <h3 className="text-sm text-gray-600">{label}</h3>
              <p className={`mt-2 text-4xl font-semibold ${tone}`}>{value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mb-6 grid gap-6 xl:grid-cols-2">
        {isLoading ? (
          <>
            <div className="rounded-lg bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div className="text-sm font-semibold text-gray-800">My Pending Approvals</div>
                <div className="text-sm font-medium text-[var(--primary)]">Open Inbox</div>
              </div>
              <ListSkeleton items={4} />
            </div>
            <div className="rounded-lg bg-white p-5 shadow-sm">
              <div className="mb-4 text-sm font-semibold text-gray-800">Upcoming Deadlines</div>
              <ListSkeleton items={4} />
            </div>
          </>
        ) : (
          <>
            <div className="overflow-hidden rounded-lg bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
                <h3 className="font-semibold text-gray-800">My Pending Approvals</h3>
                <Link to="/approval-inbox" className="text-sm font-medium text-[var(--primary)] hover:text-[color:var(--brand-header-start)]">
                  Open Inbox
                </Link>
              </div>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Submission</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Step</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Due</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">SLA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {dashboard.pending_approvals.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-sm text-gray-500">
                        No approvals are currently assigned to you.
                      </td>
                    </tr>
                  ) : (
                    dashboard.pending_approvals.map((approval) => (
                      <tr key={approval.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm">
                          <Link
                            to={`/submission/${approval.submission_record_id}`}
                            className="font-medium text-blue-700 hover:text-blue-900"
                          >
                            {approval.submission_id}
                          </Link>
                          <div className="text-xs text-gray-500">{approval.report_name}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          <div>{approval.workflow_step_name}</div>
                          <div className="text-xs text-gray-500">
                            {approval.assignee_name} • {formatApprovalRuntimeValue(approval.group_mode)}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">{approval.due_at ?? "-"}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`rounded-full px-2 py-1 text-xs font-semibold ${getApprovalAssignmentStatusBadge(approval.assignment_status).className}`}>
                            {getApprovalAssignmentStatusBadge(approval.assignment_status).label}
                          </span>
                          <div className="mt-2">
                            <span className={`rounded-full px-2 py-1 text-xs font-semibold ${getApprovalDueBadge(approval.due_at).className}`}>
                              {getApprovalDueBadge(approval.due_at).label}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="overflow-hidden rounded-lg bg-white shadow-sm">
              <div className="border-b border-gray-200 px-5 py-4">
                <h3 className="font-semibold text-gray-800">Upcoming Deadlines</h3>
              </div>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Submission</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Owner</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Next Due</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">SLA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {dashboard.upcoming_deadlines.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-sm text-gray-500">
                        No upcoming deadlines were returned by the workflow service.
                      </td>
                    </tr>
                  ) : (
                    dashboard.upcoming_deadlines.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm">
                          <Link to={`/submission/${item.id}`} className="font-medium text-blue-700 hover:text-blue-900">
                            {item.submission_id}
                          </Link>
                          <div className="text-xs text-gray-500">{item.current_step_name}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">{item.current_owner_name || "-"}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{item.next_due_at ?? "-"}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`rounded-full px-2 py-1 text-xs font-semibold ${getSlaBadgeClass(getSubmissionOverallSlaStatus(item))}`}>
                            {formatSlaStatus(getSubmissionOverallSlaStatus(item))}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="overflow-hidden rounded-lg bg-white shadow-sm">
          <div className="border-b border-gray-200 px-5 py-4">
            <h3 className="font-semibold text-gray-800">Workload by State</h3>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">State</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Open Submissions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {dashboard.workload_by_state.length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-4 py-6 text-center text-sm text-gray-500">
                    No workload rows available.
                  </td>
                </tr>
              ) : (
                dashboard.workload_by_state.map((row) => (
                  <tr key={row.state} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-700">{row.state}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{row.count}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="overflow-hidden rounded-lg bg-white shadow-sm">
          <div className="border-b border-gray-200 px-5 py-4">
            <h3 className="font-semibold text-gray-800">Task Backlog by State</h3>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">State</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Open Tasks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {dashboard.task_backlog_by_state.length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-4 py-6 text-center text-sm text-gray-500">
                    No task backlog rows available.
                  </td>
                </tr>
              ) : (
                dashboard.task_backlog_by_state.map((row) => (
                  <tr key={row.state} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-700">{row.state}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{row.open_tasks}</td>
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
