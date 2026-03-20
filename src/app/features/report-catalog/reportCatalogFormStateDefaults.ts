/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog form state defaults
 * Purpose: Define the default form, workflow, and email-template state for the report catalog editor.
 * Public contract: Exports reusable default state objects for report catalog form hooks.
 */
import type {
  EmailTemplate,
  FormData,
  WorkflowTimeline,
} from "./reportCatalogFormModels";
import { DEFAULT_EMAIL_BODY } from "./reportCatalogFormUtils";

export const DEFAULT_FORM_DATA: FormData = {
  id: "",
  report_name: "",
  payor: "Medicaid",
  state: "MN",
  lob: "Individual",
  regulatory_body: "SEC",
  frequency: "Monthly",
  due_day: "15",
  sla_profile_id: "",
  description: "",
  report_formats: "Excel",
  submission_channel: "API",
  selected_layout_template_id: "",
};

export const DEFAULT_WORKFLOW_TIMELINE: WorkflowTimeline = {
  analyst_start_days: 7,
  manager_review_days: 3,
  compliance_review_days: 2,
  final_approval_days: 2,
  buffer_days: 1,
};

export const DEFAULT_EMAIL_TEMPLATE: EmailTemplate = {
  subject: "Approval Required: {{REPORT_NAME}} - {{PERIOD}}",
  body: DEFAULT_EMAIL_BODY,
  include_submission_details: true,
  include_approval_deadline: true,
  logo_url: "",
  brand_color: "#2d8b5f",
  blocks_json: [],
};
