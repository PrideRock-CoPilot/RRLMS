/**
 * Breadcrumbs: src > app > features > approval-inbox > use approval inbox page
 * Purpose: Own Approval Inbox route state, loading, filtering, and summary counts outside the route component.
 * Public contract: Exports the Approval Inbox page hook used by the route-level page.
 */
import { useCallback, useMemo, useState } from "react";

import { fetchPendingApprovals } from "../../lib/rrlmsApi";
import { getApprovalDueSlaStatus } from "../../lib/approvalRuntimeDisplay";
import type { PendingApprovalItem } from "../../lib/rrlmsModels";
import { useTrackedCachedResource } from "../../lib/useTrackedCachedResource";

// Section: approval inbox page hook

export function useApprovalInboxPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const loadPendingApprovals = useCallback(() => fetchPendingApprovals(), []);
  const resource = useTrackedCachedResource<PendingApprovalItem[]>({
    cacheKey: "approval:pending",
    scenario: "approval",
    label: "Loading approval inbox...",
    load: loadPendingApprovals,
  });
  const items = resource.data ?? [];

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
  const totalAlertCount = filteredItems.reduce(
    (total, item) => total + item.alert_count,
    0,
  );

  return {
    items,
    filteredItems,
    searchTerm,
    errorMessage: resource.errorMessage,
    isLoading: resource.isLoading,
    isRefreshing: resource.isRefreshing,
    overdueCount,
    atRiskCount,
    totalAlertCount,
    setSearchTerm,
  };
}
