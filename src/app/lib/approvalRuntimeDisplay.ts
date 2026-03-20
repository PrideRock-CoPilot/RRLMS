/**
 * Breadcrumbs: src > app > lib > approval runtime display
 * Purpose: Format native approval runtime statuses and due states for inbox, dashboard, and submission detail views.
 * Public contract: Exports pure display helpers for approval runtime badges and actionable-state checks.
 */
import type { SlaStatus } from "./rrlms-models/sharedTypes";

type Badge = {
  className: string;
  label: string;
};

const ACTIONABLE_ASSIGNMENT_STATUSES = new Set(["ACTIVE", "ESCALATED"]);

// Section: approval runtime status helpers

export function formatApprovalRuntimeValue(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

export function isApprovalAssignmentActionable(status: string) {
  return ACTIONABLE_ASSIGNMENT_STATUSES.has(status);
}

export function getApprovalAssignmentStatusBadge(status: string): Badge {
  switch (status) {
    case "APPROVED":
      return { className: "bg-green-100 text-green-800", label: "Approved" };
    case "DENIED":
      return { className: "bg-red-100 text-red-800", label: "Denied" };
    case "CLARIFICATION_REQUESTED":
      return {
        className: "bg-amber-100 text-amber-800",
        label: "Clarification Requested",
      };
    case "REWORK_REQUESTED":
      return {
        className: "bg-orange-100 text-orange-800",
        label: "Rework Requested",
      };
    case "ESCALATED":
      return { className: "bg-purple-100 text-purple-800", label: "Escalated" };
    case "DELEGATED":
      return { className: "bg-sky-100 text-sky-800", label: "Delegated" };
    case "REASSIGNED":
      return { className: "bg-cyan-100 text-cyan-800", label: "Reassigned" };
    case "ISSUE_NOTED":
      return { className: "bg-yellow-100 text-yellow-800", label: "Issue Noted" };
    case "ACTIVE":
      return { className: "bg-emerald-100 text-emerald-800", label: "Active" };
    case "PENDING":
      return { className: "bg-gray-100 text-gray-700", label: "Pending" };
    default:
      return {
        className: "bg-gray-100 text-gray-700",
        label: formatApprovalRuntimeValue(status || "pending"),
      };
  }
}

export function getApprovalGroupStatusBadge(status: string): Badge {
  switch (status) {
    case "APPROVED":
      return { className: "bg-green-100 text-green-800", label: "Approved" };
    case "DENIED":
      return { className: "bg-red-100 text-red-800", label: "Denied" };
    case "CLARIFICATION_REQUESTED":
      return {
        className: "bg-amber-100 text-amber-800",
        label: "Clarification Requested",
      };
    case "REWORK_REQUESTED":
      return {
        className: "bg-orange-100 text-orange-800",
        label: "Rework Requested",
      };
    case "ACTIVE":
      return { className: "bg-emerald-100 text-emerald-800", label: "Active" };
    case "PENDING":
      return { className: "bg-gray-100 text-gray-700", label: "Pending" };
    default:
      return {
        className: "bg-gray-100 text-gray-700",
        label: formatApprovalRuntimeValue(status || "pending"),
      };
  }
}

export function getApprovalDueSlaStatus(dueAt: string | null): SlaStatus {
  if (!dueAt) {
    return "NORMAL";
  }
  const dueTime = Date.parse(dueAt);
  if (Number.isNaN(dueTime)) {
    return "NORMAL";
  }
  const daysRemaining = (dueTime - Date.now()) / (1000 * 60 * 60 * 24);
  if (daysRemaining < 0) {
    return "OVERDUE";
  }
  if (daysRemaining <= 2) {
    return "AT_RISK";
  }
  return "NORMAL";
}

export function getApprovalDueBadge(dueAt: string | null): Badge {
  const status = getApprovalDueSlaStatus(dueAt);
  if (status === "OVERDUE") {
    return { className: "bg-red-100 text-red-800", label: "Overdue" };
  }
  if (status === "AT_RISK") {
    return { className: "bg-amber-100 text-amber-800", label: "At Risk" };
  }
  return { className: "bg-blue-100 text-blue-800", label: "On Track" };
}
