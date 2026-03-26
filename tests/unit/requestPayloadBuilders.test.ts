import { describe, expect, it } from "vitest";

import {
  buildAdHocActionPayload,
  buildAdHocRequestCreatePayload,
  buildReportChangeActionPayload,
  buildReportChangeRequestCreatePayload,
  buildRequestCorrespondencePayload,
  createAdHocActionFormState,
  createAdHocRequestFormState,
  createCorrespondenceFormState,
  createReportChangeActionFormState,
  createReportChangeRequestFormState,
} from "../../src/app/features/requests/requestModels";

describe("request payload builders", () => {
  it("maps the ad hoc request form into the strict backend payload", () => {
    const form = {
      ...createAdHocRequestFormState(),
      request_type: "REPORT",
      source: "Email",
      origin_channel: "Inbox",
      requester_name: "Playwright Analyst",
      requester_email: " analyst@example.com ",
      state_contact_name: " State Contact ",
      state_contact_email: "state@example.com",
      impacted_staff_text: "Analyst One\nAnalyst Two",
      due_date: "2026-04-01",
      related_report_id: "report-123",
      request_detail: "Detailed request summary for backend validation.",
      owner_name: " Queue Owner ",
      submit_elsewhere: true,
    };

    expect(buildAdHocRequestCreatePayload(form, "Monthly Enrollment Report")).toEqual({
      request_type: "REPORT",
      source: "Email",
      origin_channel: "Inbox",
      requester_name: "Playwright Analyst",
      requester_email: "analyst@example.com",
      state_contact_name: "State Contact",
      state_contact_email: "state@example.com",
      impacted_staff: ["Analyst One", "Analyst Two"],
      due_date: "2026-04-01",
      related_report_id: "report-123",
      related_report_name: "Monthly Enrollment Report",
      request_detail: "Detailed request summary for backend validation.",
      owner_name: "Queue Owner",
      submit_elsewhere: true,
    });
  });

  it("omits ui-only request fields from the ad hoc payload", () => {
    const payload = buildAdHocRequestCreatePayload(createAdHocRequestFormState(), null);

    expect(payload).not.toHaveProperty("impacted_staff_text");
  });

  it("maps the ad hoc action form into the backend payload", () => {
    const form = {
      ...createAdHocActionFormState(),
      action: "START_REVIEW",
      owner_name: " Review Lead ",
      due_date: "2026-04-15",
      resolution_summary: "Moved into review.",
      submit_elsewhere: true,
    };

    expect(buildAdHocActionPayload(form)).toEqual({
      action: "START_REVIEW",
      owner_name: "Review Lead",
      due_date: "2026-04-15",
      resolution_summary: "Moved into review.",
      submit_elsewhere: true,
    });
  });

  it("maps the report change request form into the strict backend payload", () => {
    const form = {
      ...createReportChangeRequestFormState(),
      request_kind: "TEMPLATE_UPDATE",
      source: "State request",
      origin_channel: "Email",
      requester_name: "Change Analyst",
      requester_email: " change@example.com ",
      state_contact_name: " State Reviewer ",
      state_contact_email: "reviewer@example.com",
      due_date: "2026-04-22",
      target_report_id: "report-002",
      requested_changes_summary: "Adjust the submission workbook layout and metadata.",
      owner_name: " Change Lead ",
    };

    expect(
      buildReportChangeRequestCreatePayload(form, "Quarterly Financial Summary"),
    ).toEqual({
      request_kind: "TEMPLATE_UPDATE",
      source: "State request",
      origin_channel: "Email",
      requester_name: "Change Analyst",
      requester_email: "change@example.com",
      state_contact_name: "State Reviewer",
      state_contact_email: "reviewer@example.com",
      due_date: "2026-04-22",
      target_report_id: "report-002",
      target_report_name: "Quarterly Financial Summary",
      requested_changes_summary: "Adjust the submission workbook layout and metadata.",
      owner_name: "Change Lead",
    });
  });

  it("maps the report change action form into the backend payload", () => {
    const form = {
      ...createReportChangeActionFormState(),
      action: "MARK_IMPLEMENTED",
      owner_name: " Implementation Lead ",
      due_date: "2026-05-01",
      implementation_outcome: "Applied the requested workbook changes.",
      implemented_report_id: "report-004",
    };

    expect(buildReportChangeActionPayload(form)).toEqual({
      action: "MARK_IMPLEMENTED",
      owner_name: "Implementation Lead",
      due_date: "2026-05-01",
      implementation_outcome: "Applied the requested workbook changes.",
      implemented_report_id: "report-004",
    });
  });

  it("maps correspondence form state without leaking ui-only fields", () => {
    const form = {
      ...createCorrespondenceFormState(),
      direction: "INBOUND",
      channel: "EMAIL",
      occurred_at: "2026-04-02",
      participants_text: "one@example.com, two@example.com",
      subject: "Follow-up received",
      summary: "Captured the follow-up response from the state contact.",
      evidence_url: " https://example.com/evidence ",
    };

    expect(buildRequestCorrespondencePayload(form)).toEqual({
      direction: "INBOUND",
      channel: "EMAIL",
      occurred_at: "2026-04-02",
      participants: ["one@example.com", "two@example.com"],
      subject: "Follow-up received",
      summary: "Captured the follow-up response from the state contact.",
      evidence_url: "https://example.com/evidence",
    });
    expect(buildRequestCorrespondencePayload(form)).not.toHaveProperty("participants_text");
  });
});
