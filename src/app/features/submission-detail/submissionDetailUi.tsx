/**
 * Breadcrumbs: src > app > features > submission-detail > submission detail ui
 * Purpose: Provide shared status badges, colors, and panel primitives for the submission detail feature.
 * Public contract: Exports reusable UI helpers and layout primitives for submission-detail tabs.
 */
import type { ReactNode } from "react";
import { CheckCircle, Clock, XCircle } from "lucide-react";

import type {
  SlaStatus,
  SubmissionApprovalStep,
  SubmissionTask,
} from "../../lib/rrlmsModels";

export type SlaBadge = {
  className: string;
  label: string;
};

// Section: badge and status helpers

export function getWorkflowStateColor(state: string) {
  switch (state) {
    case "ANALYST_PRODUCTION":
      return "bg-blue-100 text-blue-800";
    case "REGULATORY_REVIEW":
      return "bg-purple-100 text-purple-800";
    case "BUSINESS_OWNER_REVIEW":
      return "bg-yellow-100 text-yellow-800";
    case "PLAN_APPROVAL":
      return "bg-orange-100 text-orange-800";
    case "READY_TO_SUBMIT":
      return "bg-emerald-100 text-emerald-800";
    case "SUBMITTED_TO_STATE":
      return "bg-cyan-100 text-cyan-800";
    case "RETURNED_BY_STATE":
      return "bg-rose-100 text-rose-800";
    case "ACCEPTED_BY_STATE":
    case "SUBMITTED":
      return "bg-green-100 text-green-800";
    case "CLOSED":
      return "bg-gray-100 text-gray-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

export function formatSubmissionActionLabel(actionType: string) {
  const labels: Record<string, string> = {
    EXTENSION_REQUESTED: "Extension Requested",
    EXTENSION_APPROVED: "Extension Approved",
    SUBMITTED_TO_STATE: "Submitted to State",
    RETURNED_BY_STATE: "Returned by State",
    ACCEPTED_BY_STATE: "Accepted by State",
    RESUBMISSION_CREATED: "Resubmission Created",
    SANCTION_RECORDED: "Sanction Recorded",
    CLOSE: "Close Submission",
  };

  return (
    labels[actionType] ??
    actionType
      .toLowerCase()
      .split("_")
      .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
      .join(" ")
  );
}

export function getSubmissionActionBadgeClass(actionType: string) {
  switch (actionType) {
    case "SUBMITTED_TO_STATE":
      return "bg-cyan-100 text-cyan-800";
    case "RETURNED_BY_STATE":
      return "bg-rose-100 text-rose-800";
    case "ACCEPTED_BY_STATE":
      return "bg-green-100 text-green-800";
    case "RESUBMISSION_CREATED":
      return "bg-amber-100 text-amber-800";
    case "EXTENSION_REQUESTED":
    case "EXTENSION_APPROVED":
      return "bg-violet-100 text-violet-800";
    case "CLOSE":
      return "bg-slate-200 text-slate-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

export function getTaskStatusColor(status: SubmissionTask["status"]) {
  switch (status) {
    case "COMPLETED":
      return "bg-green-100 text-green-800";
    case "IN_PROGRESS":
      return "bg-blue-100 text-blue-800";
    case "TODO":
      return "bg-gray-100 text-gray-800";
    case "CANCELLED":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

export function getTaskStatusIcon(status: SubmissionTask["status"]) {
  switch (status) {
    case "COMPLETED":
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    case "IN_PROGRESS":
      return <Clock className="h-4 w-4 text-blue-600" />;
    case "TODO":
      return <Clock className="h-4 w-4 text-gray-600" />;
    case "CANCELLED":
      return <XCircle className="h-4 w-4 text-red-600" />;
    default:
      return <Clock className="h-4 w-4 text-gray-600" />;
  }
}

export function getSlaBadge(status: SlaStatus, daysUntilDue?: number): SlaBadge {
  switch (status) {
    case "OVERDUE":
      return {
        className: "bg-red-100 text-red-800",
        label:
          typeof daysUntilDue === "number"
            ? `Overdue (${Math.abs(daysUntilDue)}d)`
            : "Overdue",
      };
    case "AT_RISK":
      return {
        className: "bg-orange-100 text-orange-800",
        label:
          typeof daysUntilDue === "number"
            ? `At Risk (${daysUntilDue}d)`
            : "At Risk",
      };
    case "COMPLETED":
      return {
        className: "bg-green-100 text-green-800",
        label: "Completed",
      };
    case "REJECTED":
      return {
        className: "bg-slate-200 text-slate-700",
        label: "Rejected",
      };
    default:
      return {
        className: "bg-blue-100 text-blue-800",
        label:
          typeof daysUntilDue === "number"
            ? `Normal (${daysUntilDue}d)`
            : "Normal",
      };
  }
}

export function getApprovalStatusColor(status: SubmissionApprovalStep["status"]) {
  switch (status) {
    case "Approved":
      return "bg-green-100 text-green-800";
    case "Rejected":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

// Section: shared panel primitives

export function MetricCard({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="mt-2">{children}</div>
    </div>
  );
}

export function SectionPanel({
  title,
  icon,
  description,
  action,
  children,
}: {
  title: string;
  icon: ReactNode;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-lg bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-gray-800">
            {icon}
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-sm text-gray-600">{description}</p>
          ) : null}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function EmptyPanelState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
      {message}
    </div>
  );
}
