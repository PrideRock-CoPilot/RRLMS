/**
 * Breadcrumbs: src > app > features > admin-config > AdminConfigAccessRequestsPanel
 * Purpose: Render pending access-review cards outside the AdminConfig route file.
 * Public contract: Exports the pending-access-request panel used by the AdminConfig access tab.
 */
import type { AccessRequestRecord } from "../../lib/rrlmsModels";
import type { AccessReviewDraft } from "./adminConfigModels";

type AdminConfigAccessRequestsPanelProps = {
  accessReviewDrafts: Record<string, AccessReviewDraft>;
  pendingAccessRequests: AccessRequestRecord[];
  roleOptions: string[];
  onDraftChange: (requestId: string, draft: AccessReviewDraft) => void;
  onReview: (
    requestId: string,
    decision: "APPROVED" | "DENIED",
  ) => Promise<void> | void;
};

export function AdminConfigAccessRequestsPanel({
  accessReviewDrafts,
  pendingAccessRequests,
  roleOptions,
  onDraftChange,
  onReview,
}: AdminConfigAccessRequestsPanelProps) {
  return (
    <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-6">
      <h3 className="font-semibold text-gray-800">Pending Access Requests</h3>
      {pendingAccessRequests.map((request) => {
        const approvedRole =
          accessReviewDrafts[request.id]?.approvedRole ??
          request.requestedRole ??
          "ANALYST";
        const reviewerComments =
          accessReviewDrafts[request.id]?.reviewerComments ?? "";

        return (
          <div
            key={request.id}
            className="rounded-lg border border-gray-200 bg-gray-50 p-4"
          >
            <div className="font-medium text-gray-900">
              {request.requesterName || request.requesterEmail}
            </div>
            <div className="text-sm text-gray-600">
              {request.requesterEmail}
            </div>
            <p className="mt-2 text-sm text-gray-700">
              {request.businessJustification}
            </p>
            <div className="mt-3 grid gap-3">
              <select
                value={approvedRole}
                onChange={(event) =>
                  onDraftChange(request.id, {
                    approvedRole: event.target.value,
                    reviewerComments,
                  })
                }
                className="rounded border border-gray-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                title="Approved role"
              >
                {roleOptions
                  .filter((role) => role !== "REQUESTER")
                  .map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
              </select>
              <textarea
                value={reviewerComments}
                onChange={(event) =>
                  onDraftChange(request.id, {
                    approvedRole,
                    reviewerComments: event.target.value,
                  })
                }
                rows={3}
                placeholder="Reviewer comments"
                className="rounded border border-gray-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
              />
            </div>
            <div className="mt-3 flex gap-3">
              <button
                onClick={() => void onReview(request.id, "APPROVED")}
                className="rounded bg-[#2d8b5f] px-4 py-2 text-sm text-white hover:bg-[#3d9b6f]"
              >
                Approve Request
              </button>
              <button
                onClick={() => void onReview(request.id, "DENIED")}
                className="rounded border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Deny Request
              </button>
            </div>
          </div>
        );
      })}
      {pendingAccessRequests.length === 0 && (
        <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          No pending access requests.
        </div>
      )}
    </div>
  );
}
