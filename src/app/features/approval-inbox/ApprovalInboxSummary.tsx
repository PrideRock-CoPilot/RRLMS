/**
 * Breadcrumbs: src > app > features > approval-inbox > ApprovalInboxSummary
 * Purpose: Render Approval Inbox summary metrics without mixing route state and table markup.
 * Public contract: Exports the summary card strip used by the Approval Inbox page.
 */
type ApprovalInboxSummaryProps = {
  pendingCount: number;
  overdueCount: number;
  atRiskCount: number;
  totalAlertCount: number;
};

// Section: approval inbox summary

export function ApprovalInboxSummary({
  pendingCount,
  overdueCount,
  atRiskCount,
  totalAlertCount,
}: ApprovalInboxSummaryProps) {
  return (
    <div className="mb-6 grid gap-4 md:grid-cols-4">
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <div className="text-sm text-gray-600">Pending Approvals</div>
        <div className="mt-1 text-2xl font-bold text-[var(--primary)]">{pendingCount}</div>
      </div>
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <div className="text-sm text-gray-600">Overdue</div>
        <div className="mt-1 text-2xl font-bold text-red-600">{overdueCount}</div>
      </div>
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <div className="text-sm text-gray-600">At Risk</div>
        <div className="mt-1 text-2xl font-bold text-amber-600">{atRiskCount}</div>
      </div>
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <div className="text-sm text-gray-600">Submission Alerts</div>
        <div className="mt-1 text-2xl font-bold text-gray-800">{totalAlertCount}</div>
      </div>
    </div>
  );
}
