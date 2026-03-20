/**
 * Breadcrumbs: src > app > lib > rrlms api > emailTemplatesApi
 * Purpose: Keep email template API calls grouped by the email-template feature boundary.
 * Public contract: Exports frontend helpers for listing and mutating email templates.
 */

import { apiRequest } from "../api";
import {
  mapEmailTemplateSummary,
  type EmailTemplateSummary,
} from "../rrlmsModels";
import type { JsonRecord } from "./shared";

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
