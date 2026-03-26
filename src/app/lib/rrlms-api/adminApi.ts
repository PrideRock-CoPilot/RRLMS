/**
 * Breadcrumbs: src > app > lib > rrlms api > adminApi
 * Purpose: Keep admin, audit, and operational API calls grouped by the admin feature boundary.
 * Public contract: Exports frontend helpers for admin configuration, audit reporting, and operational actions.
 */

import { apiRequest } from "../api";
import {
  mapAdminConfigData,
  mapApprovalHistoryData,
  mapAuditLogData,
  type AdminConfigData,
  type ApprovalHistoryRecord,
  type AuditEventRecord,
} from "../rrlmsModels";
import { mapAccessRequestRecord } from "../rrlms-models/accessMappers";
import { mapRoleAssignmentRecord } from "../rrlms-models/adminRecordMappers";
import type { AccessRequestRecord, RoleAssignmentRecord } from "../rrlmsModels";
import { buildExportPath, buildQuerySuffix, type JsonRecord } from "./shared";

export function fetchAdminConfig(): Promise<AdminConfigData> {
  return apiRequest<JsonRecord>("/api/config").then(mapAdminConfigData);
}

export function createAdminDropdownValue(payload: JsonRecord) {
  return apiRequest<JsonRecord>("/api/config/dropdowns", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function deactivateAdminDropdownValue(configValueId: string, payload: JsonRecord) {
  return apiRequest<JsonRecord>(`/api/config/dropdowns/${configValueId}/deactivate`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function createHolidayCalendarEntry(payload: JsonRecord) {
  return apiRequest<JsonRecord>("/api/config/holidays", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function createRoleScope(payload: JsonRecord) {
  return apiRequest<JsonRecord>("/api/config/role-scopes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function createRoleAssignment(payload: JsonRecord) {
  return apiRequest<JsonRecord>("/api/config/role-assignments", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function deactivateRoleAssignment(assignmentId: string) {
  return apiRequest<JsonRecord>(`/api/config/role-assignments/${assignmentId}/deactivate`, {
    method: "PUT",
  });
}

export function reviewAccessRequest(requestId: string, payload: JsonRecord) {
  return apiRequest<JsonRecord>(`/api/config/access-requests/${requestId}/review`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapAccessRequestReviewResult);
}

export function createUserAgreement(payload: JsonRecord) {
  return apiRequest<JsonRecord>("/api/config/user-agreements", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function createNotificationRule(payload: JsonRecord) {
  return apiRequest<JsonRecord>("/api/config/notification-rules", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchApprovalPolicies() {
  return apiRequest<JsonRecord[]>("/api/config/approval-policies");
}

export function createApprovalPolicy(payload: JsonRecord) {
  return apiRequest<JsonRecord>("/api/config/approval-policies", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateApprovalPolicy(policyId: string, payload: JsonRecord) {
  return apiRequest<JsonRecord>(`/api/config/approval-policies/${policyId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function createSlaProfile(payload: JsonRecord) {
  return apiRequest<JsonRecord>("/api/config/sla-profiles", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function archiveAdminExportJob(exportJobId: string) {
  return apiRequest<JsonRecord>(`/api/config/export-jobs/${exportJobId}/archive`, {
    method: "PUT",
  });
}

export function runSlaScan(): Promise<{
  scanned_submissions: number;
  overdue_submissions: number;
  overdue_approvals: number;
  overdue_tasks: number;
  queued_events: number;
}> {
  return apiRequest("/api/ops/sla-scan", { method: "POST" });
}

export function runApprovalAutomation() {
  return apiRequest<JsonRecord>("/api/ops/approval-automation-run", {
    method: "POST",
  });
}

export function runBackgroundAutomation() {
  return apiRequest<JsonRecord>("/api/ops/background-automation-run", {
    method: "POST",
  });
}

export function fetchAuditLog(query?: URLSearchParams): Promise<AuditEventRecord[]> {
  return apiRequest<JsonRecord>(`/api/audit${buildQuerySuffix(query)}`).then(mapAuditLogData);
}

export function fetchAuditStats() {
  return apiRequest<JsonRecord>("/api/audit/stats");
}

export function buildAuditExportPath(format: "csv" | "xlsx" | "pdf", query?: URLSearchParams) {
  return buildExportPath("/api/audit/export", query, format);
}

export function fetchApprovalHistory(): Promise<ApprovalHistoryRecord[]> {
  return apiRequest<JsonRecord[]>("/api/approval-history").then(mapApprovalHistoryData);
}

export function buildApprovalHistoryExportPath(query?: URLSearchParams) {
  return buildExportPath("/api/approval-history/export", query);
}

export type AccessRequestReviewResult = {
  accessRequest: AccessRequestRecord;
  roleAssignment: RoleAssignmentRecord | null;
};

function mapAccessRequestReviewResult(value: unknown): AccessRequestReviewResult {
  const record = (value ?? {}) as JsonRecord;
  return {
    accessRequest: mapAccessRequestRecord(record.accessRequest),
    roleAssignment: record.roleAssignment ? mapRoleAssignmentRecord(record.roleAssignment) : null,
  };
}
