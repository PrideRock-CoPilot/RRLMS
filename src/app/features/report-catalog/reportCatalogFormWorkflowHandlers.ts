/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog form workflow handlers
 * Purpose: Compose workflow-step handlers for the report catalog editor.
 * Public contract: Exports the workflow-handler builder used by the report catalog form page hook.
 */
import type { Dispatch, SetStateAction } from "react";

import type { ApprovalPolicyRecord } from "../../lib/rrlmsModels";

import type { WorkflowStep } from "./reportCatalogFormModels";
import {
  applyWorkflowApprovalPolicy,
  createWorkflowStep,
  moveWorkflowStep,
  removeWorkflowStep,
  updateWorkflowStep,
} from "./reportCatalogFormWorkflowActions";

type WorkflowHandlerArgs = {
  approvalPolicies: ApprovalPolicyRecord[];
  approverOptions: Array<{ name: string; email: string }>;
  currentUserRecord: { name: string; email: string };
  emailTemplateChoices: Array<{ id: string; name: string }>;
  setWorkflowSteps: Dispatch<SetStateAction<WorkflowStep[]>>;
};

export function buildReportCatalogWorkflowHandlers({
  approvalPolicies,
  approverOptions,
  currentUserRecord,
  emailTemplateChoices,
  setWorkflowSteps,
}: WorkflowHandlerArgs) {
  const defaultApprover = approverOptions[0] ?? currentUserRecord;
  const defaultTemplateId = emailTemplateChoices[0]?.id ?? "TMPL-DEFAULT";

  return {
    handleAddWorkflowStep(stepType: WorkflowStep["step_type"] = "TASK") {
      setWorkflowSteps((current) => [
        ...current,
        createWorkflowStep(
          current.length + 1,
          stepType,
          defaultApprover,
          defaultTemplateId,
        ),
      ]);
    },
    handleUpdateWorkflowStep(
      index: number,
      field: keyof WorkflowStep,
      value: unknown,
    ) {
      setWorkflowSteps((current) =>
        updateWorkflowStep(current, index, field, value, approverOptions),
      );
    },
    handleApplyWorkflowApprovalPolicy(index: number, policyId: string) {
      setWorkflowSteps((current) =>
        applyWorkflowApprovalPolicy(current, index, policyId, approvalPolicies),
      );
    },
    handleRemoveWorkflowStep(index: number) {
      setWorkflowSteps((current) => removeWorkflowStep(current, index));
    },
    handleMoveWorkflowStep(index: number, direction: "up" | "down") {
      setWorkflowSteps((current) => moveWorkflowStep(current, index, direction));
    },
  };
}
