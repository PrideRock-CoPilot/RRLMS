/**
 * Breadcrumbs: src > app > features > admin-config > AdminConfigApprovalPoliciesTab
 * Purpose: Render approval-policy administration outside the AdminConfig route component.
 * Public contract: Exports the approval-policies tab used by the AdminConfig page.
 */
import type { ApprovalPolicyRecord } from "../../lib/rrlmsModels";
import {
  APPROVAL_MODES,
  APPROVAL_MODE_LABELS,
  APPROVAL_TIMING_UNITS,
  ANY_ACTIVATION_STRATEGIES,
  ANY_ACTIVATION_STRATEGY_LABELS,
} from "../../lib/domain";
import type { ApprovalPolicyFormState } from "./adminConfigModels";

type AdminConfigApprovalPoliciesTabProps = {
  approvalPolicies: ApprovalPolicyRecord[];
  approvalPolicyForm: ApprovalPolicyFormState;
  onApprovalPolicyFormChange: (form: ApprovalPolicyFormState) => void;
  onCreate: () => Promise<void> | void;
};

export function AdminConfigApprovalPoliciesTab({
  approvalPolicies,
  approvalPolicyForm,
  onApprovalPolicyFormChange,
  onCreate,
}: AdminConfigApprovalPoliciesTabProps) {
  // Section: approval policy tab content

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <p className="mb-4 text-sm text-gray-600">
          Approval policies define reminder cadence, escalation timing, mode,
          and delegation defaults. Notification rules continue to control
          channel routing and recipients.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <input
            type="text"
            placeholder="Policy Code"
            value={approvalPolicyForm.code}
            onChange={(event) =>
              onApprovalPolicyFormChange({
                ...approvalPolicyForm,
                code: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2"
          />
          <input
            type="text"
            placeholder="Policy Name"
            value={approvalPolicyForm.name}
            onChange={(event) =>
              onApprovalPolicyFormChange({
                ...approvalPolicyForm,
                name: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2"
          />
          <select
            value={approvalPolicyForm.approval_mode}
            onChange={(event) =>
              onApprovalPolicyFormChange({
                ...approvalPolicyForm,
                approval_mode: event.target.value as ApprovalPolicyFormState["approval_mode"],
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2"
          >
            {APPROVAL_MODES.map((m) => (
              <option key={m} value={m}>{APPROVAL_MODE_LABELS[m] ?? m}</option>
            ))}
          </select>
          <select
            value={approvalPolicyForm.any_activation_strategy}
            onChange={(event) =>
              onApprovalPolicyFormChange({
                ...approvalPolicyForm,
                any_activation_strategy: event.target.value as ApprovalPolicyFormState["any_activation_strategy"],
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2"
          >
            {ANY_ACTIVATION_STRATEGIES.map((s) => (
              <option key={s} value={s}>{ANY_ACTIVATION_STRATEGY_LABELS[s] ?? s}</option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            placeholder="Minimum Approvals"
            value={approvalPolicyForm.minimum_approvals}
            onChange={(event) =>
              onApprovalPolicyFormChange({
                ...approvalPolicyForm,
                minimum_approvals: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2"
          />
          <div className="grid grid-cols-[minmax(0,1fr)_12rem] gap-2">
            <input
              type="number"
              min="0"
              placeholder="Reminder Delay"
              value={approvalPolicyForm.reminder_delay_days}
              onChange={(event) =>
                onApprovalPolicyFormChange({
                  ...approvalPolicyForm,
                  reminder_delay_days: event.target.value,
                })
              }
              className="rounded border border-gray-300 bg-gray-50 px-3 py-2"
            />
            <select
              value={approvalPolicyForm.reminder_delay_unit}
              onChange={(event) =>
                onApprovalPolicyFormChange({
                  ...approvalPolicyForm,
                  reminder_delay_unit: event.target.value,
                })
              }
              className="rounded border border-gray-300 bg-gray-50 px-3 py-2"
            >
              {APPROVAL_TIMING_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_12rem] gap-2">
            <input
              type="number"
              min="0"
              placeholder="Reminder Interval"
              value={approvalPolicyForm.reminder_interval_days}
              onChange={(event) =>
                onApprovalPolicyFormChange({
                  ...approvalPolicyForm,
                  reminder_interval_days: event.target.value,
                })
              }
              className="rounded border border-gray-300 bg-gray-50 px-3 py-2"
            />
            <select
              value={approvalPolicyForm.reminder_interval_unit}
              onChange={(event) =>
                onApprovalPolicyFormChange({
                  ...approvalPolicyForm,
                  reminder_interval_unit: event.target.value,
                })
              }
              className="rounded border border-gray-300 bg-gray-50 px-3 py-2"
            >
              {APPROVAL_TIMING_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_12rem] gap-2">
            <input
              type="number"
              min="0"
              placeholder="Escalation Delay"
              value={approvalPolicyForm.escalation_delay_days}
              onChange={(event) =>
                onApprovalPolicyFormChange({
                  ...approvalPolicyForm,
                  escalation_delay_days: event.target.value,
                })
              }
              className="rounded border border-gray-300 bg-gray-50 px-3 py-2"
            />
            <select
              value={approvalPolicyForm.escalation_delay_unit}
              onChange={(event) =>
                onApprovalPolicyFormChange({
                  ...approvalPolicyForm,
                  escalation_delay_unit: event.target.value,
                })
              }
              className="rounded border border-gray-300 bg-gray-50 px-3 py-2"
            >
              {APPROVAL_TIMING_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={approvalPolicyForm.description}
            onChange={(event) =>
              onApprovalPolicyFormChange({
                ...approvalPolicyForm,
                description: event.target.value,
              })
            }
            placeholder="Description"
            rows={3}
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 md:col-span-2"
          />
          <textarea
            value={approvalPolicyForm.escalation_targets_text}
            onChange={(event) =>
              onApprovalPolicyFormChange({
                ...approvalPolicyForm,
                escalation_targets_text: event.target.value,
              })
            }
            placeholder="Escalation targets, one per line: name|email|role"
            rows={4}
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2"
          />
          <textarea
            value={approvalPolicyForm.default_delegate_targets_text}
            onChange={(event) =>
              onApprovalPolicyFormChange({
                ...approvalPolicyForm,
                default_delegate_targets_text: event.target.value,
              })
            }
            placeholder="Default delegate targets, one per line: name|email|role"
            rows={4}
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2"
          />
        </div>
        <button
          onClick={() => void onCreate()}
          className="mt-4 rounded bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
        >
          Save Approval Policy
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Code
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Mode
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Minimum
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Reminder
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Escalation
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {approvalPolicies.map((policy) => (
              <tr key={policy.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-700">
                  <div className="font-medium">{policy.code}</div>
                  <div className="text-xs text-gray-500">{policy.name}</div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {policy.approvalMode}
                  <div className="text-xs text-gray-500">
                    {policy.anyActivationStrategy}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {policy.minimumApprovals}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {policy.reminderDelayDays} {policy.reminderDelayUnit}
                  <div className="text-xs text-gray-500">
                    every {policy.reminderIntervalDays} {policy.reminderIntervalUnit}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {policy.escalationDelayDays} {policy.escalationDelayUnit}
                </td>
              </tr>
            ))}
            {approvalPolicies.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-sm text-gray-500"
                >
                  No approval policies have been configured yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
