/**
 * Breadcrumbs: src > app > lib > rrlms api > submissionsApi
 * Purpose: Keep submission and approval API calls grouped by the submission feature boundary.
 * Public contract: Exports frontend helpers for submission list/detail workflows and related mutations.
 */

import { apiRequest } from "../api";
import {
  mapPendingApprovalItem,
  mapSubmissionDetailData,
  mapSubmissionListItem,
  type PendingApprovalItem,
  type SubmissionDetailData,
  type SubmissionListItem,
} from "../rrlmsModels";
import { buildQuerySuffix, type JsonRecord } from "./shared";

export function fetchSubmissions(query?: URLSearchParams): Promise<SubmissionListItem[]> {
  return apiRequest<JsonRecord[]>(`/api/submissions${buildQuerySuffix(query)}`).then(
    (payload) => payload.map(mapSubmissionListItem),
  );
}

export function fetchSubmissionDetail(submissionId: string): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(`/api/submissions/${submissionId}`).then(
    mapSubmissionDetailData,
  );
}

export function fetchSubmissionApprovalGroups(submissionId: string) {
  return apiRequest<JsonRecord[]>(`/api/submissions/${submissionId}/approval-groups`);
}

export function addSubmissionTask(
  submissionId: string,
  payload: JsonRecord,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(`/api/submissions/${submissionId}/tasks`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapSubmissionDetailData);
}

export function updateSubmissionTask(
  submissionId: string,
  taskId: string,
  payload: JsonRecord,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(`/api/submissions/${submissionId}/tasks/${taskId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  }).then(mapSubmissionDetailData);
}

export function addSubmissionArtifact(
  submissionId: string,
  payload: JsonRecord,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(`/api/submissions/${submissionId}/artifacts`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapSubmissionDetailData);
}

export function archiveSubmissionArtifact(
  submissionId: string,
  artifactId: string,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(
    `/api/submissions/${submissionId}/artifacts/${artifactId}/archive`,
    { method: "PUT" },
  ).then(mapSubmissionDetailData);
}

export function fetchPendingApprovals(): Promise<PendingApprovalItem[]> {
  return apiRequest<JsonRecord[]>("/api/approvals/pending").then((payload) =>
    payload.map(mapPendingApprovalItem),
  );
}

export function addSubmissionComment(
  submissionId: string,
  payload: JsonRecord,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(`/api/submissions/${submissionId}/comments`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapSubmissionDetailData);
}

export function applySubmissionApprovalAction(
  submissionId: string,
  assignmentId: string,
  payload: JsonRecord,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(
    `/api/submissions/${submissionId}/approvals/${assignmentId}/actions`,
    { method: "POST", body: JSON.stringify(payload) },
  ).then(mapSubmissionDetailData);
}

export function fetchSubmissionApprovalHistory(submissionId: string, assignmentId: string) {
  return apiRequest<JsonRecord[]>(
    `/api/submissions/${submissionId}/approvals/${assignmentId}/history`,
  );
}

export function remindSubmissionApproval(
  submissionId: string,
  assignmentId: string,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(
    `/api/submissions/${submissionId}/approvals/${assignmentId}/remind`,
    { method: "POST" },
  ).then(mapSubmissionDetailData);
}

export function escalateSubmissionApproval(
  submissionId: string,
  assignmentId: string,
  payload: JsonRecord,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(
    `/api/submissions/${submissionId}/approvals/${assignmentId}/escalate`,
    { method: "POST", body: JSON.stringify(payload) },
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
  ).then(mapSubmissionDetailData);
}

export function applySubmissionAction(
  submissionId: string,
  payload: JsonRecord,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(`/api/submissions/${submissionId}/actions`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapSubmissionDetailData);
}
