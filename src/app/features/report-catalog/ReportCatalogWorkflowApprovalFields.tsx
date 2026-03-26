/**
 * Breadcrumbs: src > app > features > report-catalog > workflow approval fields
 * Purpose: Render approval-runtime-specific workflow step fields without bloating the main workflow tab.
 * Public contract: Exports the approval-only workflow field group used by the report catalog workflow tab.
 */
import type { ApprovalPolicyRecord } from "../../lib/rrlmsModels";

import {
  formatApprovalTargetsText,
  parseApprovalTargetsText,
} from "../../lib/approvalTargets";
import {
  APPROVAL_MODES,
  APPROVAL_MODE_LABELS,
  ANY_ACTIVATION_STRATEGIES,
  ANY_ACTIVATION_STRATEGY_LABELS,
} from "../../lib/domain";
import type { WorkflowStep } from "./reportCatalogFormModels";
type ReportCatalogWorkflowApprovalFieldsProps = {
  index: number;
  step: WorkflowStep;
  approvalPolicyChoices: ApprovalPolicyRecord[];
  onUpdateWorkflowStep: (
    index: number,
    field: keyof WorkflowStep,
    value: unknown,
  ) => void;
  onApplyWorkflowApprovalPolicy: (index: number, policyId: string) => void;
};

// Section: approval runtime workflow fields

export function ReportCatalogWorkflowApprovalFields({
  index,
  step,
  approvalPolicyChoices,
  onUpdateWorkflowStep,
  onApplyWorkflowApprovalPolicy,
}: ReportCatalogWorkflowApprovalFieldsProps) {
  return (
    <>
      <div className="col-span-3 rounded-lg border border-[#cde6d8] bg-[#f4fbf7] p-4">
        <div className="mb-3">
          <h4 className="text-sm font-semibold text-gray-900">
            Native Approval Runtime
          </h4>
          <p className="mt-1 text-xs text-gray-600">
            Configure the runtime group, assignee set, reminder cadence, and
            escalation behavior used when this approval step activates.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-700">
              Approval Policy
            </label>
            <select
              data-testid={`workflow-approval-policy-${index + 1}`}
              value={step.approval_policy_id || ""}
              onChange={(event) =>
                onApplyWorkflowApprovalPolicy(index, event.target.value)
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            >
              <option value="">Use Default Runtime Policy</option>
              {approvalPolicyChoices.map((policy) => (
                <option key={policy.id} value={policy.id}>
                  {policy.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-700">
              Group Label
            </label>
            <input
              data-testid={`workflow-approval-group-label-${index + 1}`}
              type="text"
              value={step.group_label}
              onChange={(event) =>
                onUpdateWorkflowStep(index, "group_label", event.target.value)
              }
              placeholder="Display label for this approval group"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-700">
              Group Key
            </label>
            <input
              data-testid={`workflow-approval-group-key-${index + 1}`}
              type="text"
              value={step.group_key}
              onChange={(event) =>
                onUpdateWorkflowStep(index, "group_key", event.target.value)
              }
              placeholder="step-approval-manager"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-700">
              Approval Mode
            </label>
            <select
              data-testid={`workflow-approval-mode-${index + 1}`}
              value={step.approval_mode}
              onChange={(event) =>
                onUpdateWorkflowStep(index, "approval_mode", event.target.value)
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            >
              {APPROVAL_MODES.map((m) => (
                <option key={m} value={m}>{APPROVAL_MODE_LABELS[m] ?? m}</option>
              ))}
            </select>
          </div>

          {step.approval_mode === "ANY" ? (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  Any Activation Strategy
                </label>
                <select
                  data-testid={`workflow-any-activation-strategy-${index + 1}`}
                  value={step.any_activation_strategy}
                  onChange={(event) =>
                    onUpdateWorkflowStep(
                      index,
                      "any_activation_strategy",
                      event.target.value,
                    )
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                >
                  {ANY_ACTIVATION_STRATEGIES.map((s) => (
                    <option key={s} value={s}>{ANY_ACTIVATION_STRATEGY_LABELS[s] ?? s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  Minimum Approvals
                </label>
                <input
                  data-testid={`workflow-minimum-approvals-${index + 1}`}
                  type="number"
                  min="1"
                  value={step.minimum_approvals}
                  onChange={(event) =>
                    onUpdateWorkflowStep(
                      index,
                      "minimum_approvals",
                      Number.parseInt(event.target.value, 10) || 1,
                    )
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                />
              </div>
            </>
          ) : null}

          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-gray-700">
              Assignment Targets
            </label>
            <textarea
              data-testid={`workflow-assignment-targets-${index + 1}`}
              value={formatApprovalTargetsText(step.assignment_targets_json)}
              onChange={(event) =>
                onUpdateWorkflowStep(
                  index,
                  "assignment_targets_json",
                  parseApprovalTargetsText(event.target.value, {
                    name: step.assignee_name,
                    email: step.assignee_email,
                    role: step.assignee_role,
                    primaryFirst: true,
                  }),
                )
              }
              rows={4}
              placeholder="One assignee per line: name|email|role"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
            <p className="mt-1 text-xs text-gray-500">
              Use the first line as the primary reviewer when the policy uses
              `PRIMARY_SUBSET_FIRST`.
            </p>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-gray-700">
              Delegate Targets
            </label>
            <textarea
              data-testid={`workflow-delegate-targets-${index + 1}`}
              value={formatApprovalTargetsText(step.delegate_targets_json)}
              onChange={(event) =>
                onUpdateWorkflowStep(
                  index,
                  "delegate_targets_json",
                  parseApprovalTargetsText(event.target.value),
                )
              }
              rows={3}
              placeholder="Optional delegates, one per line: name|email|role"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-700">
              Reminder Delay Days
            </label>
            <input
              data-testid={`workflow-reminder-delay-${index + 1}`}
              type="number"
              min="0"
              value={step.reminder_delay_days}
              onChange={(event) =>
                onUpdateWorkflowStep(
                  index,
                  "reminder_delay_days",
                  Number.parseInt(event.target.value, 10) || 0,
                )
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-700">
              Reminder Interval Days
            </label>
            <input
              data-testid={`workflow-reminder-interval-${index + 1}`}
              type="number"
              min="0"
              value={step.reminder_interval_days}
              onChange={(event) =>
                onUpdateWorkflowStep(
                  index,
                  "reminder_interval_days",
                  Number.parseInt(event.target.value, 10) || 0,
                )
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-700">
              Escalation Delay Days
            </label>
            <input
              data-testid={`workflow-escalation-delay-${index + 1}`}
              type="number"
              min="0"
              value={step.escalation_delay_days}
              onChange={(event) =>
                onUpdateWorkflowStep(
                  index,
                  "escalation_delay_days",
                  Number.parseInt(event.target.value, 10) || 0,
                )
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-gray-700">
              Escalation Targets
            </label>
            <textarea
              data-testid={`workflow-escalation-targets-${index + 1}`}
              value={formatApprovalTargetsText(step.escalation_targets_json)}
              onChange={(event) =>
                onUpdateWorkflowStep(
                  index,
                  "escalation_targets_json",
                  parseApprovalTargetsText(event.target.value),
                )
              }
              rows={3}
              placeholder="Optional escalation targets, one per line: name|email|role"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>
        </div>
      </div>
    </>
  );
}
