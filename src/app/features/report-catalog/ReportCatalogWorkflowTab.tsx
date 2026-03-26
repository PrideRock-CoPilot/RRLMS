/**
 * Breadcrumbs: src > app > features > report-catalog > workflow tab
 * Purpose: Render workflow-step authoring for report definitions without burying approval runtime inputs in the page route.
 * Public contract: Exports the workflow tab used by the report catalog editor route.
 */
import {
  CheckSquare,
  GitBranch,
  Send,
} from 'lucide-react';

import type { ApprovalPolicyRecord } from "../../lib/rrlmsModels";

import { ReportCatalogWorkflowStepCard } from "./ReportCatalogWorkflowStepCard";
import type { WorkflowStep } from './reportCatalogFormModels';

type ApproverOption = {
  name: string;
  email: string;
};

type EmailTemplateChoice = {
  id: string;
  name: string;
};

type ReportCatalogWorkflowTabProps = {
  workflowSteps: WorkflowStep[];
  approverOptions: ApproverOption[];
  approverRoleOptions: string[];
  emailTemplateChoices: EmailTemplateChoice[];
  approvalPolicyChoices: ApprovalPolicyRecord[];
  onAddWorkflowStep: (stepType: WorkflowStep['step_type']) => void;
  onUpdateWorkflowStep: (
    index: number,
    field: keyof WorkflowStep,
    value: unknown,
  ) => void;
  onApplyWorkflowApprovalPolicy: (index: number, policyId: string) => void;
  onRemoveWorkflowStep: (index: number) => void;
  onMoveWorkflowStep: (index: number, direction: 'up' | 'down') => void;
};

export function ReportCatalogWorkflowTab({
  workflowSteps,
  approverOptions,
  approverRoleOptions,
  emailTemplateChoices,
  approvalPolicyChoices,
  onAddWorkflowStep,
  onUpdateWorkflowStep,
  onApplyWorkflowApprovalPolicy,
  onRemoveWorkflowStep,
  onMoveWorkflowStep,
}: ReportCatalogWorkflowTabProps) {
  const approvalCount = workflowSteps.filter((step) => step.step_type === 'APPROVAL').length;
  const taskCount = workflowSteps.filter((step) => step.step_type === 'TASK').length;
  const autoActionCount = workflowSteps.filter((step) => step.step_type === 'AUTO_ACTION').length;
  const totalSlaDays = workflowSteps.reduce((sum, step) => sum + step.sla_days, 0);

  return (
    <div className="space-y-6">
      {/* Section: workflow toolbar */}
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Workflow Configuration</h2>
            <p className="mt-2 text-sm text-gray-600">
              Design your complete end-to-end workflow with approvals, tasks, and automated actions.
              Each step can have SLA timelines and email notifications.
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onAddWorkflowStep('TASK')}
            data-testid="workflow-step-add-task"
            className="flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 text-sm text-white hover:bg-[color:var(--brand-header-start)]"
          >
            <CheckSquare className="h-4 w-4" />
            Add Task
          </button>
          <button
            type="button"
            onClick={() => onAddWorkflowStep('APPROVAL')}
            data-testid="workflow-step-add-approval"
            className="flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 text-sm text-white hover:bg-[color:var(--brand-header-start)]"
          >
            <GitBranch className="h-4 w-4" />
            Add Approval
          </button>
          <button
            type="button"
            onClick={() => onAddWorkflowStep('AUTO_ACTION')}
            data-testid="workflow-step-add-auto-action"
            className="flex items-center gap-2 rounded-md bg-purple-600 px-4 py-2 text-sm text-white hover:bg-purple-700"
          >
            <Send className="h-4 w-4" />
            Add Auto Action
          </button>
        </div>
      </div>

      {/* Section: workflow step editor */}
      {workflowSteps.length === 0 ? (
        <div className="rounded-lg bg-white p-12 text-center shadow-sm">
          <GitBranch className="mx-auto mb-4 h-16 w-16 text-gray-400" />
          <h3 className="mb-2 text-lg font-semibold text-gray-700">No Workflow Steps Defined</h3>
          <p className="mx-auto mb-6 max-w-md text-gray-600">
            Build your custom workflow by adding tasks, approvals, and automated actions.
            Steps will execute in sequence.
          </p>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => onAddWorkflowStep('TASK')}
              className="rounded-md bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
            >
              Add First Task
            </button>
            <button
              type="button"
              onClick={() => onAddWorkflowStep('APPROVAL')}
              className="rounded-md bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
            >
              Add First Approval
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {workflowSteps.map((step, index) => (
            <ReportCatalogWorkflowStepCard
              key={index}
              index={index}
              step={step}
              workflowStepCount={workflowSteps.length}
              approverOptions={approverOptions}
              approverRoleOptions={approverRoleOptions}
              emailTemplateChoices={emailTemplateChoices}
              approvalPolicyChoices={approvalPolicyChoices}
              onUpdateWorkflowStep={onUpdateWorkflowStep}
              onApplyWorkflowApprovalPolicy={onApplyWorkflowApprovalPolicy}
              onRemoveWorkflowStep={onRemoveWorkflowStep}
              onMoveWorkflowStep={onMoveWorkflowStep}
            />
          ))}
        </div>
      )}

      {/* Section: workflow summary */}
      {workflowSteps.length > 0 && (
        <div className="rounded-lg bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-bold text-gray-800">Workflow Summary</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Total Steps:</span>
              <span className="font-semibold">{workflowSteps.length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Approvals:</span>
              <span className="font-semibold">{approvalCount}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Tasks:</span>
              <span className="font-semibold">{taskCount}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Auto Actions:</span>
              <span className="font-semibold">{autoActionCount}</span>
            </div>
            <div className="mt-2 flex justify-between border-t pt-2 text-sm">
              <span className="text-gray-600">Total SLA Days:</span>
              <span className="font-semibold text-[var(--primary)]">{totalSlaDays} days</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
