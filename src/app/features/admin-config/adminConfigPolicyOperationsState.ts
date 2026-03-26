/**
 * Breadcrumbs: src > app > features > admin-config > admin config policy operations state
 * Purpose: Build approval-policy and operations tab controllers outside the shared admin tab-state facade.
 * Public contract: Exports tab-state builders for approval policy authoring and operational actions.
 */

import {
  archiveAdminExportJob,
  createApprovalPolicy,
  runApprovalAutomation,
  runBackgroundAutomation,
} from "../../lib/rrlmsApi";
import { parseApprovalTargetsText } from "../../lib/approvalTargets";
import type {
  ApprovalPolicyRecord,
  AdminExportJobRecord,
} from "../../lib/rrlmsModels";
import {
  createApprovalPolicyFormState,
  type ApprovalPolicyFormState,
} from "./adminConfigModels";

type MutationRunner = (
  action: () => Promise<unknown>,
  successMessage: string,
  failureMessage: string,
  onSuccess?: (result: unknown) => void,
  options?: { reloadAfterSuccess?: boolean; preserveContent?: boolean },
) => Promise<unknown>;

type ScanRunner = () => Promise<void>;

// Section: approval policy tab state

export function buildApprovalPoliciesTabState(args: {
  approvalPolicies: ApprovalPolicyRecord[];
  approvalPolicyForm: ApprovalPolicyFormState;
  setApprovalPolicyForm: (form: ApprovalPolicyFormState) => void;
  runMutation: MutationRunner;
}) {
  return {
    approvalPolicies: args.approvalPolicies,
    approvalPolicyForm: args.approvalPolicyForm,
    setApprovalPolicyForm: args.setApprovalPolicyForm,
    onCreate: () =>
      args.runMutation(
        () =>
          createApprovalPolicy({
            code: args.approvalPolicyForm.code,
            name: args.approvalPolicyForm.name,
            description: args.approvalPolicyForm.description,
            approval_mode: args.approvalPolicyForm.approval_mode,
            any_activation_strategy:
              args.approvalPolicyForm.any_activation_strategy,
            minimum_approvals: Number(args.approvalPolicyForm.minimum_approvals),
            reminder_delay_days: Number(
              args.approvalPolicyForm.reminder_delay_days,
            ),
            reminder_interval_days: Number(
              args.approvalPolicyForm.reminder_interval_days,
            ),
            escalation_delay_days: Number(
              args.approvalPolicyForm.escalation_delay_days,
            ),
            reminder_delay_unit: args.approvalPolicyForm.reminder_delay_unit,
            reminder_interval_unit:
              args.approvalPolicyForm.reminder_interval_unit,
            escalation_delay_unit:
              args.approvalPolicyForm.escalation_delay_unit,
            escalation_targets_json: parseTargetRows(
              args.approvalPolicyForm.escalation_targets_text,
            ),
            default_delegate_targets_json: parseTargetRows(
              args.approvalPolicyForm.default_delegate_targets_text,
            ),
          }),
        "Approval policy saved successfully.",
        "Unable to save approval policy.",
        () => args.setApprovalPolicyForm(createApprovalPolicyFormState()),
      ),
  };
}

// Section: admin operations tab state

export function buildOperationsTabState(args: {
  exportJobs: AdminExportJobRecord[];
  onRunSlaScan: ScanRunner;
  runMutation: MutationRunner;
}) {
  return {
    exportJobs: args.exportJobs,
    onArchiveExportJob: (exportJobId: string) =>
      args.runMutation(
        () => archiveAdminExportJob(exportJobId),
        "Export job archived successfully.",
        "Unable to archive export job.",
      ),
    onRunSlaScan: args.onRunSlaScan,
    onRunApprovalAutomation: () =>
      args.runMutation(
        () => runApprovalAutomation().then(() => undefined),
        "Approval automation completed successfully.",
        "Unable to run approval automation.",
      ),
    onRunBackgroundAutomation: () =>
      args.runMutation(
        () => runBackgroundAutomation().then(() => undefined),
        "Background automation completed successfully.",
        "Unable to run background automation.",
      ),
  };
}

function parseTargetRows(value: string): Array<Record<string, string>> {
  return parseApprovalTargetsText(value).map((target) => ({
    name: String(target.name ?? ""),
    email: String(target.email ?? ""),
    role: String(target.role ?? ""),
  }));
}
