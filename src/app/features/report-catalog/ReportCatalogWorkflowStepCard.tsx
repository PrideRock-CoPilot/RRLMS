/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog workflow step card
 * Purpose: Render a single workflow-step editor card so the tab component stays focused on page-level orchestration.
 * Public contract: Exports the workflow-step card used by the report catalog workflow tab.
 */

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";

import type { ApprovalPolicyRecord } from "../../lib/rrlmsModels";

import type { WorkflowStep } from "./reportCatalogFormModels";
import { ReportCatalogWorkflowStepFields } from "./ReportCatalogWorkflowStepFields";

type ApproverOption = {
  name: string;
  email: string;
};

type EmailTemplateChoice = {
  id: string;
  name: string;
};

type ReportCatalogWorkflowStepCardProps = {
  index: number;
  step: WorkflowStep;
  workflowStepCount: number;
  approverOptions: ApproverOption[];
  approverRoleOptions: string[];
  emailTemplateChoices: EmailTemplateChoice[];
  approvalPolicyChoices: ApprovalPolicyRecord[];
  onUpdateWorkflowStep: (
    index: number,
    field: keyof WorkflowStep,
    value: unknown,
  ) => void;
  onApplyWorkflowApprovalPolicy: (index: number, policyId: string) => void;
  onRemoveWorkflowStep: (index: number) => void;
  onMoveWorkflowStep: (index: number, direction: "up" | "down") => void;
};

function getWorkflowStepAccent(stepType: WorkflowStep["step_type"]) {
  if (stepType === "APPROVAL") {
    return {
      badge: "bg-green-100 text-green-800",
      border: "border-green-200 hover:border-green-400",
      circle: "bg-[var(--primary)]",
      label: "Approval",
    };
  }

  if (stepType === "TASK") {
    return {
      badge: "bg-blue-100 text-blue-800",
      border: "border-blue-200 hover:border-blue-400",
      circle: "bg-blue-600",
      label: "Task",
    };
  }

  return {
    badge: "bg-purple-100 text-purple-800",
    border: "border-purple-200 hover:border-purple-400",
    circle: "bg-purple-600",
    label: "Auto Action",
  };
}

// Section: workflow step editor card

export function ReportCatalogWorkflowStepCard({
  index,
  step,
  workflowStepCount,
  approverOptions,
  approverRoleOptions,
  emailTemplateChoices,
  approvalPolicyChoices,
  onUpdateWorkflowStep,
  onApplyWorkflowApprovalPolicy,
  onRemoveWorkflowStep,
  onMoveWorkflowStep,
}: ReportCatalogWorkflowStepCardProps) {
  const accent = getWorkflowStepAccent(step.step_type);

  return (
    <div
      data-testid={`workflow-step-${index + 1}`}
      className={`rounded-lg border-2 bg-white p-5 shadow-sm transition-colors ${accent.border}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full font-bold text-white ${accent.circle}`}
          >
            {step.step_order}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`rounded px-2 py-1 text-xs font-semibold ${accent.badge}`}>
                {accent.label}
              </span>
              {step.is_required ? (
                <span className="text-xs font-medium text-red-600">Required</span>
              ) : null}
            </div>
            <span className="text-sm font-semibold text-gray-700">Step {step.step_order}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onMoveWorkflowStep(index, "up")}
            disabled={index === 0}
            className="rounded p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-800 disabled:cursor-not-allowed disabled:opacity-30"
            title="Move Up"
            aria-label="Move Up"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onMoveWorkflowStep(index, "down")}
            disabled={index === workflowStepCount - 1}
            className="rounded p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-800 disabled:cursor-not-allowed disabled:opacity-30"
            title="Move Down"
            aria-label="Move Down"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onRemoveWorkflowStep(index)}
            className="rounded p-2 text-red-600 hover:bg-red-50 hover:text-red-800"
            title="Remove Step"
            aria-label="Remove Step"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <ReportCatalogWorkflowStepFields
        index={index}
        step={step}
        approverOptions={approverOptions}
        approverRoleOptions={approverRoleOptions}
        emailTemplateChoices={emailTemplateChoices}
        approvalPolicyChoices={approvalPolicyChoices}
        onUpdateWorkflowStep={onUpdateWorkflowStep}
        onApplyWorkflowApprovalPolicy={onApplyWorkflowApprovalPolicy}
      />
    </div>
  );
}
