/**
 * Breadcrumbs: src > app > lib > rrlms api > submission approval api
 * Purpose: Keep approval-specific submission API calls grouped by the approval feature boundary.
 * Public contract: Exports frontend helpers for pending approvals and submission approval mutations.
 */

import { apiRequest } from "../api";
import { mapPendingApprovalItem, mapSubmissionDetailData, type PendingApprovalItem, type SubmissionDetailData } from "../rrlmsModels";
import type { JsonRecord } from "./shared";

// Section: submission approval requests

export function fetchPendingApprovals(): Promise<PendingApprovalItem[]> {
  return apiRequest<JsonRecord[]>("/api/approvals/pending").then((payload) => payload.map(mapPendingApprovalItem));
}

export function applySubmissionApprovalAction(
  submissionId: string,
  assignmentId: string,
  payload: JsonRecord,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(
    `/api/submissions/${submissionId}/approvals/${assignmentId}/actions`,
    { method: "POST", body: JSON.stringify(payload) },
    {
      tracking: {
        scenario: "approval",
        label: payload.override_reason ? "Recording approval override..." : "Recording approval decision...",
      },
    },
  ).then(mapSubmissionDetailData);
}

export function fetchSubmissionApprovalHistory(submissionId: string, assignmentId: string) {
  return apiRequest<JsonRecord[]>(`/api/submissions/${submissionId}/approvals/${assignmentId}/history`);
}

export function remindSubmissionApproval(
  submissionId: string,
  assignmentId: string,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(`/api/submissions/${submissionId}/approvals/${assignmentId}/remind`, { method: "POST" }).then(
    mapSubmissionDetailData,
  );
}

export function escalateSubmissionApproval(
  submissionId: string,
  assignmentId: string,
  payload: JsonRecord,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(
    `/api/submissions/${submissionId}/approvals/${assignmentId}/escalate`,
    { method: "POST", body: JSON.stringify(payload) },
    {
      tracking: {
        scenario: "approval",
        label: payload.override_reason ? "Recording approval override..." : "Escalating approval assignment...",
      },
    },
  ).then(mapSubmissionDetailData);
}

export function delegateSubmissionApproval(
  submissionId: string,
  assignmentId: string,
  payload: JsonRecord,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(
    `/api/submissions/${submissionId}/approvals/${assignmentId}/delegate`,
    { method: "POST", body: JSON.stringify(payload) },
    {
      tracking: {
        scenario: "approval",
        label: payload.override_reason ? "Recording approval override..." : "Delegating approval assignment...",
      },
    },
  ).then(mapSubmissionDetailData);
}
