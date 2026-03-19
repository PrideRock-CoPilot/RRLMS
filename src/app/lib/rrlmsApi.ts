import { apiRequest } from "./api";
import {
  mapAnalyticsSummaryData,
  mapReportsAnalyticsData,
  type AnalyticsSummaryData,
  type ReportsAnalyticsData,
} from "./analyticsModels";
import {
  mapDashboardData,
  mapAdminConfigData,
  mapCatalogEditorData,
  mapCatalogReport,
  mapCurrentAccessData,
  mapCurrentUserAgreements,
  mapEmailTemplateSummary,
  mapPendingApprovalItem,
  mapSubmissionDetailData,
  mapSubmissionListItem,
  type AdminConfigData,
  type CatalogEditorData,
  type CatalogReport,
  type CurrentAccessData,
  type DashboardData,
  type EmailTemplateSummary,
  type PendingApprovalItem,
  type SubmissionDetailData,
  type SubmissionListItem,
  type UserAgreementStatusRecord,
} from "./rrlmsModels";

export type JsonRecord = Record<string, unknown>;

export function fetchDashboard(): Promise<DashboardData> {
  return apiRequest<JsonRecord>("/api/dashboard").then(mapDashboardData);
}

export function fetchCurrentAccess(): Promise<CurrentAccessData> {
  return apiRequest<JsonRecord>("/api/me/access").then(mapCurrentAccessData);
}

export function submitAccessRequest(payload: JsonRecord) {
  return apiRequest<JsonRecord>("/api/access-requests", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function acceptUserAgreement(agreementId: string) {
  return apiRequest<JsonRecord>(`/api/me/agreements/${agreementId}/accept`, {
    method: "POST",
  });
}

export function fetchCurrentUserAgreements(): Promise<UserAgreementStatusRecord[]> {
  return apiRequest<JsonRecord[]>("/api/me/agreements").then(mapCurrentUserAgreements);
}

export function fetchCatalog(): Promise<CatalogReport[]> {
  return apiRequest<JsonRecord[]>("/api/catalog").then((payload) =>
    payload.map(mapCatalogReport),
  );
}

export function fetchCatalogEditor(reportId: string): Promise<CatalogEditorData> {
  return apiRequest<JsonRecord>(`/api/catalog/${reportId}/editor`).then(
    mapCatalogEditorData,
  );
}

export function createCatalogEntry(payload: JsonRecord) {
  return apiRequest<JsonRecord>("/api/catalog", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateCatalogEntry(reportId: string, payload: JsonRecord) {
  return apiRequest<JsonRecord>(`/api/catalog/${reportId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function setCatalogEntryActive(reportId: string, active: boolean) {
  return apiRequest<JsonRecord>(`/api/catalog/${reportId}/activation`, {
    method: "PUT",
    body: JSON.stringify({ active }),
  });
}

export function startSubmission(reportId: string, payload: JsonRecord) {
  return apiRequest<JsonRecord>(`/api/catalog/${reportId}/submissions`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchSubmissions(
  query?: URLSearchParams,
): Promise<SubmissionListItem[]> {
  const suffix = query && query.toString() ? `?${query.toString()}` : "";
  return apiRequest<JsonRecord[]>(`/api/submissions${suffix}`).then((payload) =>
    payload.map(mapSubmissionListItem),
  );
}

export function fetchSubmissionDetail(
  submissionId: string,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(`/api/submissions/${submissionId}`).then(
    mapSubmissionDetailData,
  );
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
    {
      method: "PUT",
    },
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

export function applySubmissionApproval(
  submissionId: string,
  approvalId: string,
  payload: JsonRecord,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(
    `/api/submissions/${submissionId}/approvals/${approvalId}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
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

export function fetchAdminConfig(): Promise<AdminConfigData> {
  return apiRequest<JsonRecord>("/api/config").then(mapAdminConfigData);
}

export function createAdminDropdownValue(payload: JsonRecord) {
  return apiRequest<JsonRecord>("/api/config/dropdowns", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function deactivateAdminDropdownValue(
  configValueId: string,
  payload: JsonRecord,
) {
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
  });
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
  return apiRequest<{
    scanned_submissions: number;
    overdue_submissions: number;
    overdue_approvals: number;
    overdue_tasks: number;
    queued_events: number;
  }>("/api/ops/sla-scan", {
    method: "POST",
  });
}

export function fetchAuditLog(query?: URLSearchParams) {
  const suffix = query && query.toString() ? `?${query.toString()}` : "";
  return apiRequest<JsonRecord>(`/api/audit${suffix}`);
}

export function fetchAuditStats() {
  return apiRequest<JsonRecord>("/api/audit/stats");
}

export function buildAuditExportPath(
  format: "csv" | "xlsx" | "pdf",
  query?: URLSearchParams,
) {
  const params = new URLSearchParams(query);
  params.set("format", format);
  return `/api/audit/export?${params.toString()}`;
}

export function fetchApprovalHistory() {
  return apiRequest<JsonRecord[]>("/api/approval-history");
}

export function buildApprovalHistoryExportPath(query?: URLSearchParams) {
  const params = new URLSearchParams(query);
  return `/api/approval-history/export?${params.toString()}`;
}

export function fetchAnalytics() {
  return apiRequest<JsonRecord>("/api/analytics").then(mapAnalyticsSummaryData);
}

export function fetchReportAnalytics(
  query?: URLSearchParams,
): Promise<ReportsAnalyticsData> {
  const suffix = query && query.toString() ? `?${query.toString()}` : "";
  return apiRequest<JsonRecord>(`/api/analytics/reports${suffix}`).then(
    mapReportsAnalyticsData,
  );
}

export function createAnalyticsExport(payload: JsonRecord): Promise<{
  message: string;
  job: AnalyticsSummaryData["exportJobs"][number];
}> {
  return apiRequest<{
    message: string;
    job: AnalyticsSummaryData["exportJobs"][number];
  }>("/api/analytics/exports", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchEmailTemplates(): Promise<EmailTemplateSummary[]> {
  return apiRequest<JsonRecord[]>("/api/email-templates").then((payload) =>
    payload.map(mapEmailTemplateSummary),
  );
}

export function createEmailTemplate(payload: JsonRecord) {
  return apiRequest<JsonRecord>("/api/email-templates", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateEmailTemplate(templateId: string, payload: JsonRecord) {
  return apiRequest<JsonRecord>(`/api/email-templates/${templateId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function setDefaultEmailTemplate(templateId: string) {
  return apiRequest<JsonRecord>(`/api/email-templates/${templateId}/default`, {
    method: "PUT",
  });
}

export function deleteEmailTemplate(templateId: string) {
  return apiRequest<JsonRecord>(`/api/email-templates/${templateId}`, {
    method: "DELETE",
  });
}
