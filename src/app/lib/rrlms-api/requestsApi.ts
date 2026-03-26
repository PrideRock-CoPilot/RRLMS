/**
 * Breadcrumbs: src > app > lib > rrlms api > requestsApi
 * Purpose: Keep request-intake API calls grouped by the Requests workspace boundary.
 * Public contract: Exports frontend helpers for ad hoc requests, report change requests, and correspondence flows.
 */

import { apiRequest } from "../api";
import {
  mapAdHocRequestDetailData,
  mapAdHocRequestRecord,
  mapReportChangeRequestDetailData,
  mapReportChangeRequestRecord,
  mapRequestFormConfig,
  type AdHocRequestDetailData,
  type AdHocRequestRecord,
  type ReportChangeRequestDetailData,
  type ReportChangeRequestRecord,
  type RequestFormConfig,
} from "../rrlmsModels";
import type { JsonRecord } from "./shared";

export function fetchRequestFormConfig(): Promise<RequestFormConfig> {
  return apiRequest<JsonRecord>("/api/requests/form-config").then(mapRequestFormConfig);
}

export function fetchAdHocRequests(): Promise<AdHocRequestRecord[]> {
  return apiRequest<JsonRecord[]>("/api/requests/adhoc").then((payload) =>
    payload.map(mapAdHocRequestRecord),
  );
}

export function createAdHocRequest(payload: JsonRecord): Promise<AdHocRequestDetailData> {
  return apiRequest<JsonRecord>("/api/requests/adhoc", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapAdHocRequestDetailData);
}

export function fetchAdHocRequestDetail(requestId: string): Promise<AdHocRequestDetailData> {
  return apiRequest<JsonRecord>(`/api/requests/adhoc/${requestId}`).then(
    mapAdHocRequestDetailData,
  );
}

export function applyAdHocRequestAction(
  requestId: string,
  payload: JsonRecord,
): Promise<AdHocRequestDetailData> {
  return apiRequest<JsonRecord>(`/api/requests/adhoc/${requestId}/actions`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapAdHocRequestDetailData);
}

export function addAdHocRequestCorrespondence(
  requestId: string,
  payload: JsonRecord,
): Promise<AdHocRequestDetailData> {
  return apiRequest<JsonRecord>(`/api/requests/adhoc/${requestId}/correspondence`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapAdHocRequestDetailData);
}

export function fetchReportChangeRequests(): Promise<ReportChangeRequestRecord[]> {
  return apiRequest<JsonRecord[]>("/api/requests/report-changes").then((payload) =>
    payload.map(mapReportChangeRequestRecord),
  );
}

export function createReportChangeRequest(
  payload: JsonRecord,
): Promise<ReportChangeRequestDetailData> {
  return apiRequest<JsonRecord>("/api/requests/report-changes", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapReportChangeRequestDetailData);
}

export function fetchReportChangeRequestDetail(
  requestId: string,
): Promise<ReportChangeRequestDetailData> {
  return apiRequest<JsonRecord>(`/api/requests/report-changes/${requestId}`).then(
    mapReportChangeRequestDetailData,
  );
}

export function applyReportChangeRequestAction(
  requestId: string,
  payload: JsonRecord,
): Promise<ReportChangeRequestDetailData> {
  return apiRequest<JsonRecord>(`/api/requests/report-changes/${requestId}/actions`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapReportChangeRequestDetailData);
}

export function addReportChangeRequestCorrespondence(
  requestId: string,
  payload: JsonRecord,
): Promise<ReportChangeRequestDetailData> {
  return apiRequest<JsonRecord>(`/api/requests/report-changes/${requestId}/correspondence`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapReportChangeRequestDetailData);
}
