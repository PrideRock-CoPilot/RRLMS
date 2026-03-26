/**
 * Breadcrumbs: src > app > features > requests > requestModels
 * Purpose: Define Requests workspace tab state and form defaults outside the route entry component.
 * Public contract: Exports request form types and factory helpers used by the Requests page hook and UI.
 */

export type RequestsTab = "adhoc" | "report-change";

export type AdHocRequestFormState = {
  request_type: string;
  source: string;
  origin_channel: string;
  requester_name: string;
  requester_email: string;
  state_contact_name: string;
  state_contact_email: string;
  impacted_staff_text: string;
  due_date: string;
  related_report_id: string;
  request_detail: string;
  owner_name: string;
  submit_elsewhere: boolean;
};

export type AdHocActionFormState = {
  action: string;
  owner_name: string;
  due_date: string;
  resolution_summary: string;
  submit_elsewhere: boolean;
};

export type ReportChangeRequestFormState = {
  request_kind: string;
  source: string;
  origin_channel: string;
  requester_name: string;
  requester_email: string;
  state_contact_name: string;
  state_contact_email: string;
  due_date: string;
  target_report_id: string;
  requested_changes_summary: string;
  owner_name: string;
};

export type ReportChangeActionFormState = {
  action: string;
  owner_name: string;
  due_date: string;
  implementation_outcome: string;
  implemented_report_id: string;
};

export type CorrespondenceFormState = {
  direction: string;
  channel: string;
  occurred_at: string;
  participants_text: string;
  subject: string;
  summary: string;
  evidence_url: string;
};

export function todayIso() {
  return new Date().toISOString().split("T")[0] ?? "";
}

export function createAdHocRequestFormState(): AdHocRequestFormState {
  return {
    request_type: "QUESTION",
    source: "",
    origin_channel: "",
    requester_name: "",
    requester_email: "",
    state_contact_name: "",
    state_contact_email: "",
    impacted_staff_text: "",
    due_date: todayIso(),
    related_report_id: "",
    request_detail: "",
    owner_name: "",
    submit_elsewhere: false,
  };
}

export function createAdHocActionFormState(): AdHocActionFormState {
  return {
    action: "TRIAGE",
    owner_name: "",
    due_date: "",
    resolution_summary: "",
    submit_elsewhere: false,
  };
}

export function createReportChangeRequestFormState(): ReportChangeRequestFormState {
  return {
    request_kind: "NEW_REPORT",
    source: "",
    origin_channel: "",
    requester_name: "",
    requester_email: "",
    state_contact_name: "",
    state_contact_email: "",
    due_date: todayIso(),
    target_report_id: "",
    requested_changes_summary: "",
    owner_name: "",
  };
}

export function createReportChangeActionFormState(): ReportChangeActionFormState {
  return {
    action: "START_REVIEW",
    owner_name: "",
    due_date: "",
    implementation_outcome: "",
    implemented_report_id: "",
  };
}

export function createCorrespondenceFormState(): CorrespondenceFormState {
  return {
    direction: "OUTBOUND",
    channel: "EMAIL",
    occurred_at: todayIso(),
    participants_text: "",
    subject: "",
    summary: "",
    evidence_url: "",
  };
}

export function parseLineList(value: string) {
  return value
    .split(/\r?\n|,/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function asNullableString(value: string) {
  const normalizedValue = value.trim();
  return normalizedValue.length > 0 ? normalizedValue : null;
}

export function buildAdHocRequestCreatePayload(
  form: AdHocRequestFormState,
  relatedReportName: string | null,
) {
  return {
    request_type: form.request_type,
    source: form.source,
    origin_channel: form.origin_channel,
    requester_name: form.requester_name,
    requester_email: asNullableString(form.requester_email),
    state_contact_name: asNullableString(form.state_contact_name),
    state_contact_email: asNullableString(form.state_contact_email),
    impacted_staff: parseLineList(form.impacted_staff_text),
    due_date: asNullableString(form.due_date),
    related_report_id: asNullableString(form.related_report_id),
    related_report_name: relatedReportName,
    request_detail: form.request_detail,
    owner_name: asNullableString(form.owner_name),
    submit_elsewhere: form.submit_elsewhere,
  };
}

export function buildAdHocActionPayload(form: AdHocActionFormState) {
  return {
    action: form.action,
    owner_name: asNullableString(form.owner_name),
    due_date: asNullableString(form.due_date),
    resolution_summary: form.resolution_summary,
    submit_elsewhere: form.submit_elsewhere,
  };
}

export function buildReportChangeRequestCreatePayload(
  form: ReportChangeRequestFormState,
  targetReportName: string | null,
) {
  return {
    request_kind: form.request_kind,
    source: form.source,
    origin_channel: form.origin_channel,
    requester_name: form.requester_name,
    requester_email: asNullableString(form.requester_email),
    state_contact_name: asNullableString(form.state_contact_name),
    state_contact_email: asNullableString(form.state_contact_email),
    due_date: asNullableString(form.due_date),
    target_report_id: asNullableString(form.target_report_id),
    target_report_name: targetReportName,
    requested_changes_summary: form.requested_changes_summary,
    owner_name: asNullableString(form.owner_name),
  };
}

export function buildReportChangeActionPayload(form: ReportChangeActionFormState) {
  return {
    action: form.action,
    owner_name: asNullableString(form.owner_name),
    due_date: asNullableString(form.due_date),
    implementation_outcome: form.implementation_outcome,
    implemented_report_id: asNullableString(form.implemented_report_id),
  };
}

export function buildRequestCorrespondencePayload(form: CorrespondenceFormState) {
  return {
    direction: form.direction,
    channel: form.channel,
    occurred_at: form.occurred_at,
    participants: parseLineList(form.participants_text),
    subject: form.subject,
    summary: form.summary,
    evidence_url: asNullableString(form.evidence_url),
  };
}
