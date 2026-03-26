/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog form loader state
 * Purpose: Apply loaded report catalog data to editor state without keeping large hydration branches in the loader hook.
 * Public contract: Exports state-application helpers used by the report catalog form loader hook.
 */

import { createPrimaryApprovalTarget } from "../../lib/approvalTargets";
import type { Dispatch, SetStateAction } from "react";
import type {
  AdminConfigData,
  CatalogEditorData,
} from "../../lib/rrlmsModels";
import type {
  Comment,
  EmailTemplate,
  FormData,
  LayoutTemplate,
  Note,
  SQLQuery,
  StorageLink,
  WorkflowStep,
  WorkflowTimeline,
} from "./reportCatalogFormModels";
import { DEFAULT_EMAIL_BRAND_COLOR } from "../../lib/brand";
import {
  buildDefaultLayoutTemplate,
  getDropdownValues,
  getDueDayOptions,
  getEmailBody,
  getPreferredCurrentUser,
  normalizeFrequency,
  toDateOrNull,
} from "./reportCatalogFormUtils";
import { DEFAULT_EMAIL_TEMPLATE } from "./reportCatalogFormStateDefaults";

type EditorLoadSetters = {
  setComments: Dispatch<SetStateAction<Comment[]>>;
  setEmailTemplate: Dispatch<SetStateAction<EmailTemplate>>;
  setFormData: Dispatch<SetStateAction<FormData>>;
  setLayoutTemplates: Dispatch<SetStateAction<LayoutTemplate[]>>;
  setNotes: Dispatch<SetStateAction<Note[]>>;
  setSqlQueries: Dispatch<SetStateAction<SQLQuery[]>>;
  setStorageLinks: Dispatch<SetStateAction<StorageLink[]>>;
  setWorkflowSteps: Dispatch<SetStateAction<WorkflowStep[]>>;
  setWorkflowTimeline: Dispatch<SetStateAction<WorkflowTimeline>>;
};

type NewCatalogSetters = {
  setFormData: Dispatch<SetStateAction<FormData>>;
  setLayoutTemplates: Dispatch<SetStateAction<LayoutTemplate[]>>;
};

// Section: loaded editor hydration

export function applyLoadedCatalogEditorState(
  editorData: CatalogEditorData,
  nextConfig: AdminConfigData,
  setters: EditorLoadSetters,
) {
  const nextFrequency = normalizeFrequency(editorData.frequency);
  const selectedLayoutTemplateId =
    editorData.selected_layout_template_id ||
    editorData.layout_templates.find((template) => template.is_active)?.id ||
    "";

  setters.setFormData({
    id: editorData.id,
    report_name: editorData.report_name,
    payor: editorData.payor,
    state: editorData.state,
    lob: editorData.lob,
    regulatory_body: editorData.regulatory_body,
    frequency: nextFrequency,
    due_day: editorData.due_day?.toString() || getDueDayOptions(nextFrequency)[0],
    sla_profile_id: editorData.sla_profile_id || nextConfig.slaProfiles[0]?.id || "",
    description: editorData.description,
    report_formats: editorData.report_formats.join(", "),
    submission_channel: editorData.submission_channel,
    selected_layout_template_id: selectedLayoutTemplateId,
  });
  setters.setWorkflowSteps(
    buildEditorWorkflowSteps(
      editorData.workflow_steps?.map((step) => ({ ...step })) || [],
      editorData.approval_path,
    ),
  );
  setters.setLayoutTemplates(
    editorData.layout_templates.map((template) => ({
      ...template,
      effective_date: toDateOrNull(template.effective_date),
      expiration_date: toDateOrNull(template.expiration_date),
    })),
  );
  setters.setSqlQueries(editorData.sql_queries.map((query) => ({ ...query })));
  setters.setWorkflowTimeline({ ...editorData.workflow_timeline });
  setters.setStorageLinks(editorData.storage_links.map((link) => ({ ...link })));
  setters.setNotes(editorData.notes.map((note) => ({ ...note })));
  setters.setComments(editorData.comments.map((comment) => ({ ...comment })));
  setters.setEmailTemplate({
    subject: editorData.email_template?.subject || DEFAULT_EMAIL_TEMPLATE.subject,
    body: getEmailBody(editorData.email_template),
    include_submission_details: true,
    include_approval_deadline: true,
    logo_url: editorData.email_template?.logo_url || "",
    brand_color: editorData.email_template?.brand_color || DEFAULT_EMAIL_BRAND_COLOR,
    blocks_json: editorData.email_template?.blocks_json || [],
  });
}

// Section: new catalog defaults

export function applyNewCatalogDefaults(
  nextConfig: AdminConfigData,
  currentFormData: FormData,
  setters: NewCatalogSetters,
) {
  const defaultTemplate = buildDefaultLayoutTemplate(
    getPreferredCurrentUser(nextConfig).name,
  );
  setters.setLayoutTemplates([defaultTemplate]);
  setters.setFormData((current) => ({
    ...current,
    payor: getDropdownValues(nextConfig, "payor", [currentFormData.payor || "Medicaid"])[0],
    state: getDropdownValues(nextConfig, "state", [currentFormData.state || "MN"])[0],
    lob: getDropdownValues(nextConfig, "lob", [currentFormData.lob || "Individual"])[0],
    regulatory_body: getDropdownValues(nextConfig, "regulatoryBody", [
      currentFormData.regulatory_body || "SEC",
    ])[0],
    frequency: normalizeFrequency(
      getDropdownValues(nextConfig, "frequency", [currentFormData.frequency || "Monthly"])[0],
    ),
    sla_profile_id: nextConfig.slaProfiles[0]?.id || currentFormData.sla_profile_id,
    submission_channel: getDropdownValues(nextConfig, "submissionChannel", [
      currentFormData.submission_channel || "API",
    ])[0],
    selected_layout_template_id: defaultTemplate.id,
  }));
}

// Section: workflow step normalization

function buildEditorWorkflowSteps(
  workflowSteps: WorkflowStep[],
  approvalPath: CatalogEditorData["approval_path"],
): WorkflowStep[] {
  if (workflowSteps.length > 0) {
    return workflowSteps.map((step) => ({
      ...step,
      approval_policy_id: step.approval_policy_id || null,
      group_key: step.group_key || `step-${step.step_order}`,
      group_label: step.group_label || step.step_name,
      approval_mode: step.approval_mode || "SEQUENTIAL",
      any_activation_strategy: step.any_activation_strategy || "ALL_AT_ONCE",
      minimum_approvals: step.minimum_approvals || 1,
      assignment_targets_json:
        step.assignment_targets_json.length > 0
          ? step.assignment_targets_json
          : step.step_type === "APPROVAL"
            ? [
                createPrimaryApprovalTarget({
                  name: step.assignee_name,
                  email: step.assignee_email,
                  role: step.assignee_role,
                }),
              ]
            : [],
      delegate_targets_json: step.delegate_targets_json || [],
      reminder_delay_days: step.reminder_delay_days || 0,
      reminder_interval_days: step.reminder_interval_days || 0,
      escalation_delay_days: step.escalation_delay_days || 0,
      escalation_targets_json: step.escalation_targets_json || [],
    }));
  }

  return approvalPath.map((step) => ({
    step_order: step.step_order,
    step_type: "APPROVAL",
    step_name: step.step_name,
    assignee_role: step.approver_role,
    assignee_name: step.approver_name,
    assignee_email: step.approver_email,
    is_required: step.is_required,
    sla_days: 3,
    task_description: "",
    send_email: step.send_email,
    email_template_id: step.email_template_id || "TMPL-DEFAULT",
    depends_on_step: null,
    auto_complete: false,
    approval_policy_id: null,
    group_key: `step-${step.step_order}`,
    group_label: step.step_name,
    approval_mode: "SEQUENTIAL",
    any_activation_strategy: "ALL_AT_ONCE",
    minimum_approvals: 1,
    assignment_targets_json: [
      createPrimaryApprovalTarget({
        name: step.approver_name,
        email: step.approver_email,
        role: step.approver_role,
      }),
    ],
    delegate_targets_json: [],
    reminder_delay_days: 0,
    reminder_interval_days: 0,
    escalation_delay_days: 0,
    escalation_targets_json: [],
  }));
}
