/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog workflow step fields
 * Purpose: Render the editable workflow-step fields outside the tracked card wrapper.
 * Public contract: Exports the workflow-step fields used by the report catalog workflow step card.
 */

import type { ApprovalPolicyRecord } from "../../lib/rrlmsModels";

import { ReportCatalogWorkflowApprovalFields } from "./ReportCatalogWorkflowApprovalFields";
import type { WorkflowStep } from "./reportCatalogFormModels";

type ApproverOption = {
  name: string;
  email: string;
};

type EmailTemplateChoice = {
  id: string;
  name: string;
};

type ReportCatalogWorkflowStepFieldsProps = {
  index: number;
  step: WorkflowStep;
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
};

// Section: workflow step field groups

export function ReportCatalogWorkflowStepFields({
  index,
  step,
  approverOptions,
  approverRoleOptions,
  emailTemplateChoices,
  approvalPolicyChoices,
  onUpdateWorkflowStep,
  onApplyWorkflowApprovalPolicy,
}: ReportCatalogWorkflowStepFieldsProps) {
  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="col-span-3">
        <label className="mb-1.5 block text-xs font-medium text-gray-700">Step Name *</label>
        <input
          type="text"
          value={step.step_name}
          onChange={(event) => onUpdateWorkflowStep(index, "step_name", event.target.value)}
          placeholder={
            step.step_type === "APPROVAL"
              ? "e.g., Manager Approval"
              : step.step_type === "TASK"
                ? "e.g., Validate Data Quality"
                : "e.g., Send Notification to Regulators"
          }
          required
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-gray-700">
          {step.step_type === "APPROVAL" ? "Approver Name *" : "Assignee Name *"}
        </label>
        <select
          value={step.assignee_name}
          onChange={(event) => onUpdateWorkflowStep(index, "assignee_name", event.target.value)}
          required
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
        >
          {approverOptions.map((approver) => (
            <option key={approver.name} value={approver.name}>
              {approver.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-gray-700">Role *</label>
        <select
          value={step.assignee_role}
          onChange={(event) => onUpdateWorkflowStep(index, "assignee_role", event.target.value)}
          required
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
        >
          {approverRoleOptions.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-gray-700">SLA Days *</label>
        <input
          type="number"
          min="1"
          value={step.sla_days}
          onChange={(event) =>
            onUpdateWorkflowStep(
              index,
              "sla_days",
              Number.parseInt(event.target.value, 10) || 1,
            )
          }
          required
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
        />
        <p className="mt-1 text-xs text-gray-500">Days to complete this step</p>
      </div>

      {step.step_type === "TASK" || step.step_type === "AUTO_ACTION" ? (
        <div className="col-span-3">
          <label className="mb-1.5 block text-xs font-medium text-gray-700">
            Description / Instructions
          </label>
          <textarea
            value={step.task_description}
            onChange={(event) =>
              onUpdateWorkflowStep(index, "task_description", event.target.value)
            }
            placeholder={
              step.step_type === "TASK"
                ? "Describe what needs to be done (e.g., Extract enrollment data from source system and validate against business rules)"
                : "Describe the automated action (e.g., Send submission package to state portal via SFTP)"
            }
            rows={3}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>
      ) : null}

      {step.step_type === "APPROVAL" ? (
        <ReportCatalogWorkflowApprovalFields
          index={index}
          step={step}
          approvalPolicyChoices={approvalPolicyChoices}
          onUpdateWorkflowStep={onUpdateWorkflowStep}
          onApplyWorkflowApprovalPolicy={onApplyWorkflowApprovalPolicy}
        />
      ) : null}

      <div className="col-span-3 mt-2 flex flex-wrap items-center gap-6">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={step.is_required}
            onChange={(event) => onUpdateWorkflowStep(index, "is_required", event.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-[var(--primary)] focus:ring-[var(--ring)]"
          />
          <span className="text-sm font-medium text-gray-700">Required Step</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={step.send_email}
            onChange={(event) => onUpdateWorkflowStep(index, "send_email", event.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-[var(--primary)] focus:ring-[var(--ring)]"
          />
          <span className="text-sm font-medium text-gray-700">Send Email Notification</span>
        </label>
        {step.step_type === "AUTO_ACTION" ? (
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={step.auto_complete || false}
              onChange={(event) =>
                onUpdateWorkflowStep(index, "auto_complete", event.target.checked)
              }
              className="h-4 w-4 rounded border-gray-300 text-[var(--primary)] focus:ring-[var(--ring)]"
            />
            <span className="text-sm font-medium text-gray-700">Auto Complete</span>
          </label>
        ) : null}
      </div>

      {step.send_email ? (
        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-700">
            Email Template
          </label>
          <select
            value={step.email_template_id}
            onChange={(event) =>
              onUpdateWorkflowStep(index, "email_template_id", event.target.value)
            }
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          >
            {emailTemplateChoices.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}
    </div>
  );
}
