/**
 * Breadcrumbs: src > app > features > admin-config > adminConfigTabState
 * Purpose: Build tab-specific AdminConfig controller objects so the route hook stays focused on shared state management.
 * Public contract: Exports tab-state builder helpers used by the AdminConfig route hook.
 */
import {
  createAdminDropdownValue,
  createHolidayCalendarEntry,
  createNotificationRule,
  createRoleScope,
  createSlaProfile,
  deactivateAdminDropdownValue,
} from "../../lib/rrlmsApi";
import type {
  AdminDropdownValue,
  HolidayCalendarRecord,
  NotificationEventRecord,
  NotificationRuleRecord,
  RoleScopeRecord,
  SlaProfileRecord,
} from "../../lib/rrlmsModels";
export {
  buildApprovalPoliciesTabState,
  buildOperationsTabState,
} from "./adminConfigPolicyOperationsState";
import {
  createDropdownFormState,
  createHolidayFormState,
  createNotificationFormState,
  createRoleScopeFormState,
  createSlaFormState,
  todayIso,
  type DropdownFormState,
  type HolidayFormState,
  type NotificationFormState,
  type RoleScopeFormState,
  type SlaFormState,
} from "./adminConfigModels";

type MutationRunner = (
  action: () => Promise<unknown>,
  successMessage: string,
  failureMessage: string,
  onSuccess?: (result: unknown) => void,
  options?: { reloadAfterSuccess?: boolean; preserveContent?: boolean },
) => Promise<unknown>;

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
