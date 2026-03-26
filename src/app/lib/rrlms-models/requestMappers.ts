/**
 * Breadcrumbs: src > app > lib > rrlms-models > requestMappers
 * Purpose: Map request-intake and correspondence payloads into typed workflow records.
 * Public contract: Exports mapper functions for request form config, lists, and details.
 */

import type {
  AdHocRequestDetailData,
  AdHocRequestRecord,
  ReportChangeRequestDetailData,
  ReportChangeRequestRecord,
  RequestCorrespondenceRecord,
  RequestDropdownOption,
  RequestFormConfig,
  RequestReportLookup,
} from "./requestTypes";
import {
  asBoolean,
  asNullableString,
  asRecord,
  asRecordArray,
  asString,
  asStringArray,
} from "./valueCoercion";

export function mapRequestDropdownOption(value: unknown): RequestDropdownOption {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    value: asString(record.value),
  };
}

export function mapRequestReportLookup(value: unknown): RequestReportLookup {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    report_name: asString(record.report_name),
    report_id: asString(record.report_id),
    state: asString(record.state),
    regulatory_body: asString(record.regulatory_body),
  };
}

export function mapRequestFormConfig(value: unknown): RequestFormConfig {
  const record = asRecord(value) ?? {};
  const dropdowns = asRecord(record.dropdowns) ?? {};
  return {
    dropdowns: {
      requestSource: asRecordArray(dropdowns.requestSource).map(mapRequestDropdownOption),
      requestOriginChannel: asRecordArray(dropdowns.requestOriginChannel).map(mapRequestDropdownOption),
      attestationType: asRecordArray(dropdowns.attestationType).map(mapRequestDropdownOption),
      evidenceType: asRecordArray(dropdowns.evidenceType).map(mapRequestDropdownOption),
      evidenceStorageProvider: asRecordArray(dropdowns.evidenceStorageProvider).map(mapRequestDropdownOption),
    },
    reports: asRecordArray(record.reports).map(mapRequestReportLookup),
    adHocRequestTypes: asStringArray(record.adHocRequestTypes),
    adHocRequestStatuses: asStringArray(record.adHocRequestStatuses),
    reportChangeKinds: asStringArray(record.reportChangeKinds),
    reportChangeStatuses: asStringArray(record.reportChangeStatuses),
  };
}

export function mapRequestCorrespondenceRecord(value: unknown): RequestCorrespondenceRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    parent_entity_type: asString(record.parent_entity_type),
    parent_entity_id: asString(record.parent_entity_id),
    direction: asString(record.direction),
    channel: asString(record.channel),
    occurred_at: asString(record.occurred_at),
    participants_json: asStringArray(record.participants_json),
    subject: asString(record.subject),
    summary: asString(record.summary),
    external_message_id: asNullableString(record.external_message_id),
    external_thread_id: asNullableString(record.external_thread_id),
    evidence_url: asNullableString(record.evidence_url),
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
  };
}

export function mapAdHocRequestRecord(value: unknown): AdHocRequestRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    business_id: asString(record.business_id),
    request_type: asString(record.request_type),
    source: asString(record.source),
    origin_channel: asString(record.origin_channel),
    requester_name: asString(record.requester_name),
    requester_email: asNullableString(record.requester_email),
    state_contact_name: asNullableString(record.state_contact_name),
    state_contact_email: asNullableString(record.state_contact_email),
    related_report_id: asNullableString(record.related_report_id),
    related_report_name: asNullableString(record.related_report_name),
    impacted_staff_json: asStringArray(record.impacted_staff_json),
    due_date: asNullableString(record.due_date),
    request_detail: asString(record.request_detail),
    status: asString(record.status),
    resolution_summary: asString(record.resolution_summary),
    submit_elsewhere: asBoolean(record.submit_elsewhere),
    owner_name: asNullableString(record.owner_name),
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
    updated_at: asString(record.updated_at),
    updated_by: asString(record.updated_by),
    closed_at: asNullableString(record.closed_at),
  };
}

export function mapAdHocRequestDetailData(value: unknown): AdHocRequestDetailData {
  const record = asRecord(value) ?? {};
  return {
    request: mapAdHocRequestRecord(record.request),
    correspondence: asRecordArray(record.correspondence).map(mapRequestCorrespondenceRecord),
  };
}

export function mapReportChangeRequestRecord(value: unknown): ReportChangeRequestRecord {
  const record = asRecord(value) ?? {};
  return {
    id: asString(record.id),
    business_id: asString(record.business_id),
    request_kind: asString(record.request_kind),
    source: asString(record.source),
    origin_channel: asString(record.origin_channel),
    requester_name: asString(record.requester_name),
    requester_email: asNullableString(record.requester_email),
    state_contact_name: asNullableString(record.state_contact_name),
    state_contact_email: asNullableString(record.state_contact_email),
    target_report_id: asNullableString(record.target_report_id),
    target_report_name: asNullableString(record.target_report_name),
    due_date: asNullableString(record.due_date),
    requested_changes_summary: asString(record.requested_changes_summary),
    status: asString(record.status),
    implementation_outcome: asString(record.implementation_outcome),
    implemented_report_id: asNullableString(record.implemented_report_id),
    owner_name: asNullableString(record.owner_name),
    created_at: asString(record.created_at),
    created_by: asString(record.created_by),
    updated_at: asString(record.updated_at),
    updated_by: asString(record.updated_by),
    closed_at: asNullableString(record.closed_at),
  };
}

export function mapReportChangeRequestDetailData(value: unknown): ReportChangeRequestDetailData {
  const record = asRecord(value) ?? {};
  return {
    request: mapReportChangeRequestRecord(record.request),
    correspondence: asRecordArray(record.correspondence).map(mapRequestCorrespondenceRecord),
  };
}
