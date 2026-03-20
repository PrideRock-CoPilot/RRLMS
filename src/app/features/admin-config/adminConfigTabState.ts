/**
 * Breadcrumbs: src > app > features > admin-config > adminConfigTabState
 * Purpose: Build tab-specific AdminConfig controller objects so the route hook stays focused on shared state management.
 * Public contract: Exports tab-state builder helpers used by the AdminConfig route hook.
 */
import {
  archiveAdminExportJob,
  createApprovalPolicy,
  createAdminDropdownValue,
  createHolidayCalendarEntry,
  createNotificationRule,
  createRoleScope,
  createSlaProfile,
  deactivateAdminDropdownValue,
  runApprovalAutomation,
} from "../../lib/rrlmsApi";
import { parseApprovalTargetsText } from "../../lib/approvalTargets";
import type {
  ApprovalPolicyRecord,
  AdminDropdownValue,
  AdminExportJobRecord,
  HolidayCalendarRecord,
  NotificationEventRecord,
  NotificationRuleRecord,
  RoleScopeRecord,
  SlaProfileRecord,
} from "../../lib/rrlmsModels";
import {
  createApprovalPolicyFormState,
  createDropdownFormState,
  createHolidayFormState,
  createNotificationFormState,
  createRoleScopeFormState,
  createSlaFormState,
  todayIso,
  type DropdownFormState,
  type HolidayFormState,
  type NotificationFormState,
  type ApprovalPolicyFormState,
  type RoleScopeFormState,
  type SlaFormState,
} from "./adminConfigModels";

type MutationRunner = (
  action: () => Promise<void>,
  successMessage: string,
  failureMessage: string,
  onSuccess?: () => void,
) => Promise<void>;

type ScanRunner = () => Promise<void>;

// Section: tab-state builders

export function buildDropdownTabState(args: {
  currentDropdownValues: AdminDropdownValue[];
  dropdownForm: DropdownFormState;
  dropdownKeys: string[];
  selectedDropdown: string;
  setDropdownForm: (form: DropdownFormState) => void;
  setSelectedDropdown: (value: string) => void;
  runMutation: MutationRunner;
}) {
  return {
    currentDropdownValues: args.currentDropdownValues,
    dropdownForm: args.dropdownForm,
    dropdownKeys: args.dropdownKeys,
    selectedDropdown: args.selectedDropdown,
    setDropdownForm: args.setDropdownForm,
    setSelectedDropdown: args.setSelectedDropdown,
    onCreate: () =>
      args.runMutation(
        () =>
          createAdminDropdownValue({
            config_type: args.selectedDropdown,
            display_value: args.dropdownForm.display_value,
            start_date: args.dropdownForm.start_date,
            end_date: args.dropdownForm.end_date || null,
          }),
        "Dropdown value created successfully.",
        "Unable to create dropdown value.",
        () => args.setDropdownForm(createDropdownFormState()),
      ),
    onDeactivate: (configValueId: string) =>
      args.runMutation(
        () =>
          deactivateAdminDropdownValue(configValueId, {
            end_date: todayIso(),
          }),
        "Dropdown value deactivated successfully.",
        "Unable to deactivate dropdown value.",
      ),
  };
}

export function buildHolidaysTabState(args: {
  holidayCalendars: HolidayCalendarRecord[];
  holidayForm: HolidayFormState;
  setHolidayForm: (form: HolidayFormState) => void;
  runMutation: MutationRunner;
}) {
  return {
    holidayCalendars: args.holidayCalendars,
    holidayForm: args.holidayForm,
    setHolidayForm: args.setHolidayForm,
    onCreate: () =>
      args.runMutation(
        () => createHolidayCalendarEntry(args.holidayForm),
        "Holiday calendar entry created successfully.",
        "Unable to create holiday calendar entry.",
        () => args.setHolidayForm(createHolidayFormState()),
      ),
  };
}

export function buildRolesTabState(args: {
  principalSuggestions: string[];
  roleOptions: string[];
  roleScopeForm: RoleScopeFormState;
  roleScopes: RoleScopeRecord[];
  setRoleScopeForm: (form: RoleScopeFormState) => void;
  runMutation: MutationRunner;
}) {
  return {
    principalSuggestions: args.principalSuggestions,
    roleOptions: args.roleOptions,
    roleScopeForm: args.roleScopeForm,
    roleScopes: args.roleScopes,
    setRoleScopeForm: args.setRoleScopeForm,
    onCreate: () =>
      args.runMutation(
        () =>
          createRoleScope({
            principal: args.roleScopeForm.principal,
            role: args.roleScopeForm.role,
            lob: args.roleScopeForm.lob || null,
            state: args.roleScopeForm.state || null,
            submission_state: args.roleScopeForm.submission_state || null,
          }),
        "Role scope created successfully.",
        "Unable to create role scope.",
        () => args.setRoleScopeForm(createRoleScopeFormState()),
      ),
  };
}

export function buildNotificationsTabState(args: {
  notificationChannels: string[];
  notificationEvents: NotificationEventRecord[];
  notificationForm: NotificationFormState;
  notificationRules: NotificationRuleRecord[];
  notificationTriggers: string[];
  setNotificationForm: (form: NotificationFormState) => void;
  defaultTrigger: string;
  defaultChannel: string;
  runMutation: MutationRunner;
}) {
  return {
    notificationChannels: args.notificationChannels,
    notificationEvents: args.notificationEvents,
    notificationForm: args.notificationForm,
    notificationRules: args.notificationRules,
    notificationTriggers: args.notificationTriggers,
    setNotificationForm: args.setNotificationForm,
    onCreate: () =>
      args.runMutation(
        () => createNotificationRule(args.notificationForm),
        "Notification rule created successfully.",
        "Unable to create notification rule.",
        () =>
          args.setNotificationForm(
            createNotificationFormState(
              args.defaultTrigger,
              args.defaultChannel,
            ),
          ),
      ),
  };
}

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

export function buildSlaTabState(args: {
  slaForm: SlaFormState;
  slaProfiles: SlaProfileRecord[];
  setSlaForm: (form: SlaFormState) => void;
  runMutation: MutationRunner;
}) {
  return {
    slaForm: args.slaForm,
    slaProfiles: args.slaProfiles,
    setSlaForm: args.setSlaForm,
    onCreate: () =>
      args.runMutation(
        () =>
          createSlaProfile({
            code: args.slaForm.code,
            name: args.slaForm.name,
            description: args.slaForm.description,
            review_days: Number(args.slaForm.review_days),
            submission_days: Number(args.slaForm.submission_days),
            active: args.slaForm.active,
          }),
        "SLA profile created successfully.",
        "Unable to create SLA profile.",
        () => args.setSlaForm(createSlaFormState()),
      ),
  };
}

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
  };
}

function parseTargetRows(value: string): Array<Record<string, string>> {
  return parseApprovalTargetsText(value).map((target) => ({
    name: String(target.name ?? ""),
    email: String(target.email ?? ""),
    role: String(target.role ?? ""),
  }));
}
