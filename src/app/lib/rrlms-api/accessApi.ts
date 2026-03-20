/**
 * Breadcrumbs: src > app > lib > rrlms api > accessApi
 * Purpose: Keep access, agreement, and dashboard API calls in one focused client module.
 * Public contract: Exports frontend helpers for dashboard, access, and user-agreement requests.
 */

import { apiRequest } from "../api";
import {
  mapCurrentAccessData,
  mapCurrentUserAgreements,
  mapDashboardData,
  type CurrentAccessData,
  type DashboardData,
  type UserAgreementStatusRecord,
} from "../rrlmsModels";
import type { JsonRecord } from "./shared";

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
