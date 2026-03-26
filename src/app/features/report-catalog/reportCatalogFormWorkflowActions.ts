/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog form workflow actions
 * Purpose: Centralize workflow-step collection updates for the report catalog editor.
 * Public contract: Exports pure collection-update helpers for report catalog workflow state.
 */
import { ROLE_OPTIONS as DEFAULT_ROLE_OPTIONS } from "../../lib/domain";

import type { ApprovalPolicyRecord } from "../../lib/rrlmsModels";
import { createPrimaryApprovalTarget } from "../../lib/approvalTargets";

import type { WorkflowStep } from "./reportCatalogFormModels";
import { formatRoleLabel } from "./reportCatalogFormUtils";

type PersonOption = {
  name: string;
  email: string;
};

// Section: workflow ordering

function renumberSteps<T extends { step_order: number }>(steps: T[]): T[] {
  return steps.map((step, index) => ({ ...step, step_order: index + 1 }));
}

// Section: step creation and updates

export function createWorkflowStep(
  stepOrder: number,
  stepType: WorkflowStep["step_type"],
  assignee: PersonOption,
  emailTemplateId: string,
): WorkflowStep {
  return {
    step_order: stepOrder,
    step_type: stepType,
    step_name: "",
    assignee_role: formatRoleLabel(DEFAULT_ROLE_OPTIONS[0]),
    assignee_name: assignee.name,
    assignee_email: assignee.email,
    is_required: true,
    sla_days: 3,
    task_description: "",
    send_email: true,
    email_template_id: emailTemplateId,
    depends_on_step: null,
    auto_complete: false,
    approval_policy_id: null,
    group_key: `step-${stepOrder}`,
    group_label: "",
    approval_mode: "SEQUENTIAL",
    any_activation_strategy: "ALL_AT_ONCE",
    minimum_approvals: 1,
    assignment_targets_json:
      stepType === "APPROVAL"
        ? [
            createPrimaryApprovalTarget({
              name: assignee.name,
              email: assignee.email,
              role: formatRoleLabel(DEFAULT_ROLE_OPTIONS[0]),
            }),
          ]
        : [],
    delegate_targets_json: [],
    reminder_delay_days: 0,
    reminder_interval_days: 0,
    escalation_delay_days: 0,
    escalation_targets_json: [],
  };
}

export function updateWorkflowStep(
  workflowSteps: WorkflowStep[],
  index: number,
  field: keyof WorkflowStep,
  value: unknown,
  assigneeOptions: PersonOption[],
): WorkflowStep[] {
  const updated = [...workflowSteps];
  const currentStep = updated[index];
  updated[index] = { ...currentStep, [field]: value };
  if (field === "assignee_name") {
    const assignee = assigneeOptions.find((option) => option.name === value);
    if (assignee) {
      updated[index].assignee_email = assignee.email;
      if (updated[index].step_type === "APPROVAL") {
        updated[index].assignment_targets_json = [
          createPrimaryApprovalTarget({
            name: String(value),
            email: assignee.email,
            role: updated[index].assignee_role,
          }),
        ];
      }
    }
  }
  if (field === "assignee_role" && updated[index].step_type === "APPROVAL") {
    updated[index].assignment_targets_json = [
      createPrimaryApprovalTarget({
        name: updated[index].assignee_name,
        email: updated[index].assignee_email,
        role: String(value),
      }),
    ];
  }
  if (field === "step_name" && updated[index].step_type === "APPROVAL") {
    const previousLabel = currentStep.group_label;
    if (!previousLabel || previousLabel === currentStep.step_name) {
      updated[index].group_label = String(value);
    }
  }
  return updated;
}

export function applyWorkflowApprovalPolicy(
  workflowSteps: WorkflowStep[],
  index: number,
  policyId: string,
  approvalPolicies: ApprovalPolicyRecord[],
): WorkflowStep[] {
  if (!policyId) {
    const updated = [...workflowSteps];
    updated[index] = {
      ...updated[index],
      approval_policy_id: null,
    };
    return updated;
  }
  const policy = approvalPolicies.find((item) => item.id === policyId);
  if (!policy) {
    return workflowSteps;
  }
  const updated = [...workflowSteps];
  updated[index] = {
    ...updated[index],
    approval_policy_id: policy.id,
    approval_mode: policy.approvalMode as WorkflowStep["approval_mode"],
    any_activation_strategy:
      policy.anyActivationStrategy as WorkflowStep["any_activation_strategy"],
    minimum_approvals: policy.minimumApprovals,
    reminder_delay_days: policy.reminderDelayDays,
    reminder_interval_days: policy.reminderIntervalDays,
    escalation_delay_days: policy.escalationDelayDays,
    escalation_targets_json: policy.escalationTargets,
    delegate_targets_json: policy.defaultDelegateTargets,
  };
  return updated;
}

// Section: step collection actions

export function removeWorkflowStep(
  workflowSteps: WorkflowStep[],
  index: number,
): WorkflowStep[] {
  return renumberSteps(workflowSteps.filter((_, itemIndex) => itemIndex !== index));
}

export function moveWorkflowStep(
  workflowSteps: WorkflowStep[],
  index: number,
  direction: "up" | "down",
): WorkflowStep[] {
  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= workflowSteps.length) {
    return workflowSteps;
  }
  const updated = [...workflowSteps];
  [updated[index], updated[targetIndex]] = [updated[targetIndex], updated[index]];
  return renumberSteps(updated);
}
