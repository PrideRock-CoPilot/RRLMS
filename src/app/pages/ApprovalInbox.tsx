/**
 * Breadcrumbs: src > app > pages > ApprovalInbox
 * Purpose: Orchestrate the ApprovalInbox route without keeping runtime state or large table markup in the page file.
 * Public contract: Exports the route-level Approval Inbox page component.
 */
import { Search } from "lucide-react";

import { CardSkeleton } from "../components/ui/skeleton";
import { ApprovalInboxSummary } from "../features/approval-inbox/ApprovalInboxSummary";
import { ApprovalInboxTable } from "../features/approval-inbox/ApprovalInboxTable";
import { useApprovalInboxPage } from "../features/approval-inbox/useApprovalInboxPage";

// Section: approval inbox route orchestration

export function ApprovalInbox() {
  const page = useApprovalInboxPage();

  return (
    <div className="bg-[var(--secondary)] p-6">
      <div className="mb-6">
        <h1 className="mb-2 text-3xl font-bold text-gray-800">Approval Inbox</h1>
        <p className="text-gray-600">Review only the current approval steps assigned to the active actor.</p>
      </div>

      {page.errorMessage && (
        <div role="alert" className="mb-4 rounded bg-red-50 px-4 py-3 text-sm text-red-700">
          {page.errorMessage}
        </div>
      )}

      {page.isLoading ? (
        <div className="mb-6 grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      ) : (
        <ApprovalInboxSummary
          pendingCount={page.filteredItems.length}
          overdueCount={page.overdueCount}
          atRiskCount={page.atRiskCount}
          totalAlertCount={page.totalAlertCount}
        />
      )}

      <div className="mb-6 rounded-lg bg-white p-4 shadow-sm">
        <div className="relative max-w-xl">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={page.searchTerm}
            onChange={(event) => page.setSearchTerm(event.target.value)}
            placeholder="Search by submission, report, step, or approver..."
            className="w-full rounded-md border border-gray-300 py-2 pl-10 pr-4 focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>
      </div>

      <ApprovalInboxTable items={page.filteredItems} isLoading={page.isLoading} />
    </div>
  );
}
