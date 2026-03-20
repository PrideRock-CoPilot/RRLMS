/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog form derived
 * Purpose: Centralize derived option builders for the report catalog form state hook.
 * Public contract: Exports pure helpers for report catalog form options and counts.
 */
import { ROLE_OPTIONS as DEFAULT_ROLE_OPTIONS } from "../../lib/domain";
import type {
  AdminConfigData,
  EmailTemplateSummary,
} from "../../lib/rrlmsModels";

import type {
  LayoutTemplate,
  WorkflowStep,
  WorkflowTimeline,
} from "./reportCatalogFormModels";
import { formatRoleLabel } from "./reportCatalogFormUtils";

export function buildApproverOptions(
  configData: AdminConfigData | null,
  workflowSteps: WorkflowStep[],
  currentUserRecord: { name: string; email: string },
) {
  const options = new Map<string, { name: string; email: string }>();
  configData?.users.forEach((user) => {
    options.set(user.name, { name: user.name, email: user.email });
  });
  workflowSteps.forEach((step) => {
    if (!options.has(step.assignee_name)) {
      options.set(step.assignee_name, {
        name: step.assignee_name,
        email: step.assignee_email,
      });
    }
  });
  if (options.size === 0) {
    options.set(currentUserRecord.name, currentUserRecord);
  }
  return Array.from(options.values());
}

export function buildApproverRoleOptions(
  configData: AdminConfigData | null,
  workflowSteps: WorkflowStep[],
) {
  const roles = new Set<string>();
  configData?.users.forEach((user) => roles.add(formatRoleLabel(user.role)));
  configData?.roleScopes.forEach((scope) => roles.add(formatRoleLabel(scope.role)));
  workflowSteps.forEach((step) => roles.add(step.assignee_role));
  if (roles.size === 0) {
    DEFAULT_ROLE_OPTIONS.forEach((role) => roles.add(formatRoleLabel(role)));
  }
  return Array.from(roles);
}

export function buildEmailTemplateChoices(
  workflowSteps: WorkflowStep[],
  availableEmailTemplates: EmailTemplateSummary[],
) {
  const templates = new Map<string, string>();
  availableEmailTemplates.forEach((template) => {
    templates.set(template.id, template.name);
  });
  workflowSteps.forEach((step) => {
    if (step.email_template_id && !templates.has(step.email_template_id)) {
      templates.set(
        step.email_template_id,
        step.email_template_id === "TMPL-DEFAULT"
          ? "Default Approval Request"
          : step.email_template_id,
      );
    }
  });
  if (!templates.has("TMPL-DEFAULT")) {
    templates.set("TMPL-DEFAULT", "Default Approval Request");
  }
  return Array.from(templates, ([id, name]) => ({ id, name }));
}

export function getActiveLayoutTemplates(layoutTemplates: LayoutTemplate[]) {
  return layoutTemplates.filter((template) => template.is_active);
}

export function getWorkflowTimelineDays(workflowTimeline: WorkflowTimeline) {
  return (
    workflowTimeline.analyst_start_days +
    workflowTimeline.manager_review_days +
    workflowTimeline.compliance_review_days +
    workflowTimeline.final_approval_days +
    workflowTimeline.buffer_days
  );
}
