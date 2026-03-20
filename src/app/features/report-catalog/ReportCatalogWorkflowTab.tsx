/**
 * Breadcrumbs: src > app > features > report-catalog > workflow tab
 * Purpose: Render workflow-step authoring for report definitions without burying approval runtime inputs in the page route.
 * Public contract: Exports the workflow tab used by the report catalog editor route.
 */
import {
  ArrowDown,
  ArrowUp,
  CheckSquare,
  GitBranch,
  Send,
  Trash2,
} from 'lucide-react';

import type { ApprovalPolicyRecord } from "../../lib/rrlmsModels";

import { ReportCatalogWorkflowApprovalFields } from "./ReportCatalogWorkflowApprovalFields";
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

function getWorkflowStepAccent(stepType: WorkflowStep['step_type']) {
  if (stepType === 'APPROVAL') {
    return {
      badge: 'bg-green-100 text-green-800',
      border: 'border-green-200 hover:border-green-400',
      button: 'bg-[#2d8b5f] hover:bg-[#3d9b6f]',
      circle: 'bg-[#2d8b5f]',
      label: 'Approval',
    };
  }

  if (stepType === 'TASK') {
    return {
      badge: 'bg-blue-100 text-blue-800',
      border: 'border-blue-200 hover:border-blue-400',
      button: 'bg-blue-600 hover:bg-blue-700',
      circle: 'bg-blue-600',
      label: 'Task',
    };
  }

  return {
    badge: 'bg-purple-100 text-purple-800',
    border: 'border-purple-200 hover:border-purple-400',
    button: 'bg-purple-600 hover:bg-purple-700',
    circle: 'bg-purple-600',
    label: 'Auto Action',
  };
}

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
            className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
          >
            <CheckSquare className="h-4 w-4" />
            Add Task
          </button>
          <button
            type="button"
            onClick={() => onAddWorkflowStep('APPROVAL')}
            data-testid="workflow-step-add-approval"
            className="flex items-center gap-2 rounded-md bg-[#2d8b5f] px-4 py-2 text-sm text-white hover:bg-[#3d9b6f]"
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
              className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              Add First Task
            </button>
            <button
              type="button"
              onClick={() => onAddWorkflowStep('APPROVAL')}
              className="rounded-md bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
            >
              Add First Approval
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {workflowSteps.map((step, index) => {
            const accent = getWorkflowStepAccent(step.step_type);

            return (
              <div
                key={index}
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
                        {step.is_required && (
                          <span className="text-xs font-medium text-red-600">Required</span>
                        )}
                      </div>
                      <span className="text-sm font-semibold text-gray-700">Step {step.step_order}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onMoveWorkflowStep(index, 'up')}
                      disabled={index === 0}
                      className="rounded p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-800 disabled:cursor-not-allowed disabled:opacity-30"
                      title="Move Up"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveWorkflowStep(index, 'down')}
                      disabled={index === workflowSteps.length - 1}
                      className="rounded p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-800 disabled:cursor-not-allowed disabled:opacity-30"
                      title="Move Down"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveWorkflowStep(index)}
                      className="rounded p-2 text-red-600 hover:bg-red-50 hover:text-red-800"
                      title="Remove Step"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-3">
                    <label className="mb-1.5 block text-xs font-medium text-gray-700">
                      Step Name *
                    </label>
                    <input
                      type="text"
                      value={step.step_name}
                      onChange={(event) => onUpdateWorkflowStep(index, 'step_name', event.target.value)}
                      placeholder={
                        step.step_type === 'APPROVAL'
                          ? 'e.g., Manager Approval'
                          : step.step_type === 'TASK'
                            ? 'e.g., Validate Data Quality'
                            : 'e.g., Send Notification to Regulators'
                      }
                      required
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-gray-700">
                      {step.step_type === 'APPROVAL' ? 'Approver Name *' : 'Assignee Name *'}
                    </label>
                    <select
                      value={step.assignee_name}
                      onChange={(event) => onUpdateWorkflowStep(index, 'assignee_name', event.target.value)}
                      required
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                    >
                      {approverOptions.map((approver) => (
                        <option key={approver.name} value={approver.name}>
                          {approver.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-gray-700">
                      Role *
                    </label>
                    <select
                      value={step.assignee_role}
                      onChange={(event) => onUpdateWorkflowStep(index, 'assignee_role', event.target.value)}
                      required
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                    >
                      {approverRoleOptions.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-gray-700">
                      SLA Days *
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={step.sla_days}
                      onChange={(event) =>
                        onUpdateWorkflowStep(
                          index,
                          'sla_days',
                          Number.parseInt(event.target.value, 10) || 1,
                        )
                      }
                      required
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                    />
                    <p className="mt-1 text-xs text-gray-500">Days to complete this step</p>
                  </div>

                  {(step.step_type === 'TASK' || step.step_type === 'AUTO_ACTION') && (
                    <div className="col-span-3">
                      <label className="mb-1.5 block text-xs font-medium text-gray-700">
                        Description / Instructions
                      </label>
                      <textarea
                        value={step.task_description}
                        onChange={(event) =>
                          onUpdateWorkflowStep(index, 'task_description', event.target.value)
                        }
                        placeholder={
                          step.step_type === 'TASK'
                            ? 'Describe what needs to be done (e.g., Extract enrollment data from source system and validate against business rules)'
                            : 'Describe the automated action (e.g., Send submission package to state portal via SFTP)'
                        }
                        rows={3}
                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                    </div>
                  )}

                  {step.step_type === 'APPROVAL' ? (
                    <ReportCatalogWorkflowApprovalFields
                      index={index}
                      step={step}
                      approvalPolicyChoices={approvalPolicyChoices}
                      onUpdateWorkflowStep={onUpdateWorkflowStep}
                      onApplyWorkflowApprovalPolicy={
                        onApplyWorkflowApprovalPolicy
                      }
                    />
                  ) : null}

                  <div className="col-span-3 mt-2 flex flex-wrap items-center gap-6">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={step.is_required}
                        onChange={(event) =>
                          onUpdateWorkflowStep(index, 'is_required', event.target.checked)
                        }
                        className="h-4 w-4 rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
                      />
                      <span className="text-sm font-medium text-gray-700">Required Step</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={step.send_email}
                        onChange={(event) =>
                          onUpdateWorkflowStep(index, 'send_email', event.target.checked)
                        }
                        className="h-4 w-4 rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
                      />
                      <span className="text-sm font-medium text-gray-700">Send Email Notification</span>
                    </label>
                    {step.step_type === 'AUTO_ACTION' && (
                      <label className="flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={step.auto_complete || false}
                          onChange={(event) =>
                            onUpdateWorkflowStep(index, 'auto_complete', event.target.checked)
                          }
                          className="h-4 w-4 rounded border-gray-300 text-[#2d8b5f] focus:ring-[#2d8b5f]"
                        />
                        <span className="text-sm font-medium text-gray-700">Auto Complete</span>
                      </label>
                    )}
                  </div>

                  {step.send_email && (
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-gray-700">
                        Email Template
                      </label>
                      <select
                        value={step.email_template_id}
                        onChange={(event) =>
                          onUpdateWorkflowStep(index, 'email_template_id', event.target.value)
                        }
                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      >
                        {emailTemplateChoices.map((template) => (
                          <option key={template.id} value={template.id}>
                            {template.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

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
              <span className="font-semibold text-[#2d8b5f]">{totalSlaDays} days</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
