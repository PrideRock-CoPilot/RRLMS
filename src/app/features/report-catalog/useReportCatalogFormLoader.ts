/**
 * Breadcrumbs: src > app > features > report-catalog > use report catalog form loader
 * Purpose: Load report-catalog form data and synchronize dependent page state.
 * Public contract: Exports the loader hook used by the report catalog form state hook.
 */
import { useEffect, type Dispatch, type SetStateAction } from "react";

import {
  fetchCatalogEditor,
  fetchEmailTemplates,
  fetchReportFormConfig,
} from "../../lib/rrlmsApi";
import { createPrimaryApprovalTarget } from "../../lib/approvalTargets";
import type {
  AdminConfigData,
  EmailTemplateSummary,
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

type LoaderArgs = {
  id: string | undefined;
  isEditing: boolean;
  dueDayOptions: string[];
  formData: FormData;
  layoutTemplates: LayoutTemplate[];
  setAvailableEmailTemplates: Dispatch<SetStateAction<EmailTemplateSummary[]>>;
  setComments: Dispatch<SetStateAction<Comment[]>>;
  setConfigData: Dispatch<SetStateAction<AdminConfigData | null>>;
  setEmailTemplate: Dispatch<SetStateAction<EmailTemplate>>;
  setErrorMessage: Dispatch<SetStateAction<string>>;
  setFormData: Dispatch<SetStateAction<FormData>>;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
  setLayoutTemplates: Dispatch<SetStateAction<LayoutTemplate[]>>;
  setNotes: Dispatch<SetStateAction<Note[]>>;
  setSqlQueries: Dispatch<SetStateAction<SQLQuery[]>>;
  setStorageLinks: Dispatch<SetStateAction<StorageLink[]>>;
  setWorkflowSteps: Dispatch<SetStateAction<WorkflowStep[]>>;
  setWorkflowTimeline: Dispatch<SetStateAction<WorkflowTimeline>>;
};

// Section: report catalog data loading and synchronization

export function useReportCatalogFormLoader({
  id,
  isEditing,
  dueDayOptions,
  formData,
  layoutTemplates,
  setAvailableEmailTemplates,
  setComments,
  setConfigData,
  setEmailTemplate,
  setErrorMessage,
  setFormData,
  setIsLoading,
  setLayoutTemplates,
  setNotes,
  setSqlQueries,
  setStorageLinks,
  setWorkflowSteps,
  setWorkflowTimeline,
}: LoaderArgs) {
  useEffect(() => {
    if (!dueDayOptions.includes(formData.due_day)) {
      setFormData((current) => ({ ...current, due_day: dueDayOptions[0] }));
    }
  }, [dueDayOptions, formData.due_day, setFormData]);

  useEffect(() => {
    let isMounted = true;

    async function loadForm() {
      setIsLoading(true);
      try {
        const [nextConfig, nextEmailTemplates, editorData] = await Promise.all([
          fetchReportFormConfig(),
          fetchEmailTemplates(),
          isEditing && id ? fetchCatalogEditor(id) : Promise.resolve(null),
        ]);
        if (!isMounted) {
          return;
        }
        setConfigData(nextConfig);
        setAvailableEmailTemplates(nextEmailTemplates);
        if (editorData) {
          const nextFrequency = normalizeFrequency(editorData.frequency);
          const selectedLayoutTemplateId =
            editorData.selected_layout_template_id ||
            editorData.layout_templates.find((template) => template.is_active)?.id ||
            "";
          setFormData({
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
          setWorkflowSteps(
            getEditorWorkflowSteps(
              editorData.workflow_steps?.map((step) => ({ ...step })) || [],
              editorData.approval_path,
            ),
          );
          setLayoutTemplates(
            editorData.layout_templates.map((template) => ({
              ...template,
              effective_date: toDateOrNull(template.effective_date),
              expiration_date: toDateOrNull(template.expiration_date),
            })),
          );
          setSqlQueries(editorData.sql_queries.map((query) => ({ ...query })));
          setWorkflowTimeline({ ...editorData.workflow_timeline });
          setStorageLinks(editorData.storage_links.map((link) => ({ ...link })));
          setNotes(editorData.notes.map((note) => ({ ...note })));
          setComments(editorData.comments.map((comment) => ({ ...comment })));
          setEmailTemplate({
            subject: editorData.email_template?.subject || DEFAULT_EMAIL_TEMPLATE.subject,
            body: getEmailBody(editorData.email_template),
            include_submission_details: true,
            include_approval_deadline: true,
            logo_url: editorData.email_template?.logo_url || "",
            brand_color: editorData.email_template?.brand_color || "#2d8b5f",
            blocks_json: editorData.email_template?.blocks_json || [],
          });
        } else {
          const defaultTemplate = buildDefaultLayoutTemplate(
            getPreferredCurrentUser(nextConfig).name,
          );
          setLayoutTemplates([defaultTemplate]);
          setFormData((current) => ({
            ...current,
            payor: getDropdownValues(nextConfig, "payor", [current.payor || "Medicaid"])[0],
            state: getDropdownValues(nextConfig, "state", [current.state || "MN"])[0],
            lob: getDropdownValues(nextConfig, "lob", [current.lob || "Individual"])[0],
            regulatory_body: getDropdownValues(nextConfig, "regulatoryBody", [
              current.regulatory_body || "SEC",
            ])[0],
            frequency: normalizeFrequency(
              getDropdownValues(nextConfig, "frequency", [current.frequency || "Monthly"])[0],
            ),
            sla_profile_id: nextConfig.slaProfiles[0]?.id || current.sla_profile_id,
            submission_channel: getDropdownValues(nextConfig, "submissionChannel", [
              current.submission_channel || "API",
            ])[0],
            selected_layout_template_id: defaultTemplate.id,
          }));
        }
        setErrorMessage("");
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to load report configuration.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadForm();
    return () => {
      isMounted = false;
    };
  }, [
    id,
    isEditing,
    setAvailableEmailTemplates,
    setComments,
    setConfigData,
    setEmailTemplate,
    setErrorMessage,
    setFormData,
    setIsLoading,
    setLayoutTemplates,
    setNotes,
    setSqlQueries,
    setStorageLinks,
    setWorkflowSteps,
    setWorkflowTimeline,
  ]);

  useEffect(() => {
    if (layoutTemplates.length === 0) {
      return;
    }
    const hasSelectedTemplate = layoutTemplates.some(
      (template) => template.id === formData.selected_layout_template_id,
    );
    if (!hasSelectedTemplate) {
      const nextTemplateId =
        layoutTemplates.find((template) => template.is_active)?.id ||
        layoutTemplates[0].id;
      setFormData((current) => ({
        ...current,
        selected_layout_template_id: nextTemplateId,
      }));
    }
  }, [formData.selected_layout_template_id, layoutTemplates, setFormData]);
}

function getEditorWorkflowSteps(
  workflowSteps: WorkflowStep[],
  approvalPath: Array<{
    step_order: number;
    step_name: string;
    approver_role: string;
    approver_name: string;
    approver_email: string;
    is_required: boolean;
    send_email: boolean;
    email_template_id: string;
  }>,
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
