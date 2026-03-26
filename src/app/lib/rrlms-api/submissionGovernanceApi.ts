/**
 * Breadcrumbs: src > app > lib > rrlms api > submission governance api
 * Purpose: Group filing-governance submission API calls outside the base submission list and work-item helpers.
 * Public contract: Exports frontend helpers for submission actions, attestations, evidence, events, and corrective actions.
 */

import { apiRequest } from "../api";
import { mapSubmissionDetailData, type SubmissionDetailData } from "../rrlmsModels";
import type { JsonRecord } from "./shared";

// Section: filing governance requests

export function addSubmissionAttestation(submissionId: string, payload: JsonRecord): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(`/api/submissions/${submissionId}/attestations`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapSubmissionDetailData);
}

export function updateSubmissionAttestation(
  submissionId: string,
  attestationId: string,
  payload: JsonRecord,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(`/api/submissions/${submissionId}/attestations/${attestationId}/actions`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapSubmissionDetailData);
}

export function addSubmissionExternalEvent(submissionId: string, payload: JsonRecord): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(`/api/submissions/${submissionId}/external-events`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapSubmissionDetailData);
}

export function addSubmissionEvidence(submissionId: string, payload: JsonRecord): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(`/api/submissions/${submissionId}/evidence`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapSubmissionDetailData);
}

export function addSubmissionCorrectiveAction(
  submissionId: string,
  payload: JsonRecord,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(`/api/submissions/${submissionId}/corrective-actions`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapSubmissionDetailData);
}

export function updateSubmissionCorrectiveAction(
  submissionId: string,
  correctiveActionId: string,
  payload: JsonRecord,
): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(`/api/submissions/${submissionId}/corrective-actions/${correctiveActionId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  }).then(mapSubmissionDetailData);
}

export function applySubmissionAction(submissionId: string, payload: JsonRecord): Promise<SubmissionDetailData> {
  return apiRequest<JsonRecord>(`/api/submissions/${submissionId}/actions`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(mapSubmissionDetailData);
}
