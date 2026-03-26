/**
 * Breadcrumbs: src > app > lib > rrlms api > catalogApi
 * Purpose: Keep report-catalog API calls grouped by the catalog feature boundary.
 * Public contract: Exports frontend helpers for report catalog reads, writes, and submission starts.
 */

import { apiRequest } from "../api";
import {
  mapAdminConfigData,
  mapCatalogEditorData,
  mapCatalogReport,
  type AdminConfigData,
  type CatalogEditorData,
  type CatalogReport,
} from "../rrlmsModels";
import type { JsonRecord } from "./shared";

export type SubmissionStartResponse = {
  id: string;
  message: string;
  submission: {
    id: string;
    submission_id: string;
    report_id: string;
    report_name: string;
    workflow_state: string;
    due_to_state: string;
    assigned_analyst: string;
    status: string;
  };
  bootstrap: {
    task_count: number;
    approval_step_count: number;
    email_step_count: number;
    workflow_step_names: string[];
  };
};

export function fetchCatalog(): Promise<CatalogReport[]> {
  return apiRequest<JsonRecord[]>("/api/catalog").then((payload) =>
    payload.map(mapCatalogReport),
  );
}

export function fetchReportFormConfig(): Promise<AdminConfigData> {
  return apiRequest<JsonRecord>("/api/catalog/form-config").then(mapAdminConfigData);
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
  return apiRequest<SubmissionStartResponse>(
    `/api/catalog/${reportId}/submissions`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    {
      tracking: {
        scenario: "submission",
        label: "Creating submission and starting workflow...",
      },
    },
  );
}
