import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Eye, Search } from "lucide-react";

import { fetchPendingApprovals } from "../lib/rrlmsApi";
import { displayWorkflowState, type PendingApprovalItem, type SlaStatus } from "../lib/rrlmsModels";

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

function formatSlaStatus(status: SlaStatus) {
  return status.replaceAll("_", " ");
}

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
          item.step_name.toLowerCase().includes(query) ||
          item.approver_name.toLowerCase().includes(query)
        );
      }),
    [items, searchTerm],
  );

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
            {filteredItems.filter((item) => item.sla_status === "OVERDUE").length}
          </div>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-600">At Risk</div>
          <div className="mt-1 text-2xl font-bold text-amber-600">
            {filteredItems.filter((item) => item.sla_status === "AT_RISK").length}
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
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Workflow</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Step Owner</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Due</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">SLA</th>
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
                  <tr key={item.id} className={item.sla_status === "OVERDUE" ? "bg-red-50 hover:bg-red-100/40" : "hover:bg-gray-50"}>
                    <td className="px-4 py-4 text-sm">
                      <div className="font-medium text-gray-900">{item.submission_id}</div>
                      <div className="text-xs text-gray-500">{item.report_name}</div>
                      <div className="text-xs text-gray-500">
                        {item.payor} • {item.state} • {item.lob}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">
                      <div>{item.step_name}</div>
                      <div className="text-xs text-gray-500">{displayWorkflowState(item.workflow_state)}</div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">
                      <div>{item.approver_name}</div>
                      <div className="text-xs text-gray-500">{item.approver_role}</div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">
                      <div>{item.due_date ?? "-"}</div>
                      <div className="text-xs text-gray-500">State due: {item.submission_due_to_state}</div>
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${getSlaBadgeClass(item.sla_status)}`}>
                        {formatSlaStatus(item.sla_status)}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right text-sm">
                      <Link
                        to={`/submission/${item.submission_record_id}`}
                        className="inline-flex items-center gap-1.5 rounded bg-blue-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Review Submission
                      </Link>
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
