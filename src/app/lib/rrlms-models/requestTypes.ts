/**
 * Breadcrumbs: src > app > lib > rrlms-models > requestTypes
 * Purpose: Define request-intake and correspondence model shapes used by the Requests workspace.
 * Public contract: Exports request-facing frontend types consumed by request pages, tabs, and API clients.
 */

export type RequestDropdownOption = {
  id: string;
  value: string;
};

export type RequestReportLookup = {
  id: string;
  report_name: string;
  report_id: string;
  state: string;
  regulatory_body: string;
};

export type RequestFormConfig = {
  dropdowns: {
    requestSource: RequestDropdownOption[];
    requestOriginChannel: RequestDropdownOption[];
    attestationType: RequestDropdownOption[];
    evidenceType: RequestDropdownOption[];
    evidenceStorageProvider: RequestDropdownOption[];
  };
  reports: RequestReportLookup[];
  adHocRequestTypes: string[];
  adHocRequestStatuses: string[];
  reportChangeKinds: string[];
  reportChangeStatuses: string[];
};

export type RequestCorrespondenceRecord = {
  id: string;
  parent_entity_type: string;
  parent_entity_id: string;
  direction: string;
  channel: string;
  occurred_at: string;
  participants_json: string[];
  subject: string;
  summary: string;
  external_message_id: string | null;
  external_thread_id: string | null;
  evidence_url: string | null;
  created_at: string;
  created_by: string;
};

export type AdHocRequestRecord = {
  id: string;
  business_id: string;
  request_type: string;
  source: string;
  origin_channel: string;
  requester_name: string;
  requester_email: string | null;
  state_contact_name: string | null;
  state_contact_email: string | null;
  related_report_id: string | null;
  related_report_name: string | null;
  impacted_staff_json: string[];
  due_date: string | null;
  request_detail: string;
  status: string;
  resolution_summary: string;
  submit_elsewhere: boolean;
  owner_name: string | null;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  closed_at: string | null;
};

export type AdHocRequestDetailData = {
  request: AdHocRequestRecord;
  correspondence: RequestCorrespondenceRecord[];
};

export type ReportChangeRequestRecord = {
  id: string;
  business_id: string;
  request_kind: string;
  source: string;
  origin_channel: string;
  requester_name: string;
  requester_email: string | null;
  state_contact_name: string | null;
  state_contact_email: string | null;
  target_report_id: string | null;
  target_report_name: string | null;
  due_date: string | null;
  requested_changes_summary: string;
  status: string;
  implementation_outcome: string;
  implemented_report_id: string | null;
  owner_name: string | null;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  closed_at: string | null;
};

export type ReportChangeRequestDetailData = {
  request: ReportChangeRequestRecord;
  correspondence: RequestCorrespondenceRecord[];
};
