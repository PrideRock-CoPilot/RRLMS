/**
 * Breadcrumbs: src > app > features > admin-config > useAdminConfigPage
 * Purpose: Manage AdminConfig route state, reloads, and shared mutation handling outside the route component.
 * Public contract: Exports the AdminConfig page hook used by the route-level AdminConfig page.
 */
import { useEffect, useState } from "react";

import { fetchAdminConfig, runSlaScan } from "../../lib/rrlmsApi";
import {
  NOTIFICATION_CHANNELS as DEFAULT_NOTIFICATION_CHANNELS,
  NOTIFICATION_TRIGGERS as DEFAULT_NOTIFICATION_TRIGGERS,
  ROLE_OPTIONS as DEFAULT_ROLE_OPTIONS,
} from "../../lib/domain";
import type { AdminConfigData } from "../../lib/rrlmsModels";
import { buildAccessTabState } from "./adminConfigAccessState";
import {
  buildDropdownTabState,
  buildHolidaysTabState,
  buildNotificationsTabState,
  buildApprovalPoliciesTabState,
  buildOperationsTabState,
  buildRolesTabState,
  buildSlaTabState,
} from "./adminConfigTabState";
import {
  createApprovalPolicyFormState,
  createAgreementFormState,
  createDropdownFormState,
  createHolidayFormState,
  createNotificationFormState,
  createRoleAssignmentFormState,
  createRoleScopeFormState,
  createSlaFormState,
  type AccessReviewDraft,
  type TabType,
} from "./adminConfigModels";

// Section: admin-config route state and actions

export function useAdminConfigPage() {
  const [activeTab, setActiveTab] = useState<TabType>("dropdowns");
  const [configData, setConfigData] = useState<AdminConfigData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedDropdown, setSelectedDropdown] = useState("payor");
  const [dropdownForm, setDropdownForm] = useState(createDropdownFormState);
  const [holidayForm, setHolidayForm] = useState(createHolidayFormState);
  const [roleScopeForm, setRoleScopeForm] = useState(createRoleScopeFormState);
  const [roleAssignmentForm, setRoleAssignmentForm] = useState(
    createRoleAssignmentFormState,
  );
  const [agreementForm, setAgreementForm] = useState(createAgreementFormState);
  const [accessReviewDrafts, setAccessReviewDrafts] = useState<
    Record<string, AccessReviewDraft>
  >({});
  const [notificationForm, setNotificationForm] = useState(() =>
    createNotificationFormState(
      DEFAULT_NOTIFICATION_TRIGGERS[0],
      DEFAULT_NOTIFICATION_CHANNELS[0],
    ),
  );
  const [approvalPolicyForm, setApprovalPolicyForm] = useState(
    createApprovalPolicyFormState,
  );
  const [slaForm, setSlaForm] = useState(createSlaFormState);

  useEffect(() => {
    void loadConfig();
  }, []);

  const dropdownKeys = Object.keys(configData?.dropdowns ?? {});
  const currentDropdownValues = configData?.dropdowns[selectedDropdown] ?? [];
  const roleOptions = configData?.availableRoles.length
    ? configData.availableRoles
    : DEFAULT_ROLE_OPTIONS;
  const notificationTriggers = configData?.availableNotificationTriggers.length
    ? configData.availableNotificationTriggers
    : DEFAULT_NOTIFICATION_TRIGGERS;
  const notificationChannels = configData?.availableNotificationChannels.length
    ? configData.availableNotificationChannels
    : DEFAULT_NOTIFICATION_CHANNELS;
  const principalSuggestions = [
    ...(configData?.directoryUsers ?? []).map(
      (user) => `${user.email} • ${user.displayName}`,
    ),
    ...(configData?.directoryGroups ?? []).map(
      (group) => `${group.displayName} • Group`,
    ),
  ];
  const assignmentPrincipalSuggestions =
    roleAssignmentForm.assignment_type === "GROUP"
      ? (configData?.directoryGroups ?? []).map(
          (group) => `${group.displayName} - Group`,
        )
      : (configData?.directoryUsers ?? []).map(
          (user) => `${user.email} - ${user.displayName}`,
        );
  const pendingAccessRequests = (configData?.accessRequests ?? []).filter(
    (request) => request.requestStatus === "PENDING",
  );
  const reviewedAccessRequests = (configData?.accessRequests ?? []).filter(
    (request) => request.requestStatus !== "PENDING",
  );

  async function loadConfig() {
    setIsLoading(true);
    try {
      const data = await fetchAdminConfig();
      setConfigData(data);
      setErrorMessage("");
      const availableKeys = Object.keys(data.dropdowns);
      if (
        availableKeys.length > 0 &&
        !availableKeys.includes(selectedDropdown)
      ) {
        setSelectedDropdown(availableKeys[0]);
      }
    } catch (error) {
      setErrorMessage(
        formatError(error, "Unable to load admin configuration."),
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function runMutation(
    action: () => Promise<void>,
    successMessage: string,
    failureMessage: string,
    onSuccess?: () => void,
  ) {
    try {
      await action();
      setNotice(successMessage);
      setErrorMessage("");
      onSuccess?.();
      await loadConfig();
    } catch (error) {
      setErrorMessage(formatError(error, failureMessage));
    }
  }

  async function handleRunSlaScan() {
    try {
      const result = await runSlaScan();
      setNotice(
        `SLA scan completed. ${result.overdue_submissions} overdue submissions, ${result.overdue_approvals} overdue approvals, ${result.overdue_tasks} overdue tasks, ${result.queued_events} notification events queued.`,
      );
      setErrorMessage("");
      await loadConfig();
    } catch (error) {
      setErrorMessage(formatError(error, "Unable to run SLA scan."));
    }
  }

  return {
    activeTab,
    setActiveTab,
    isLoading,
    errorMessage,
    notice,
    dropdownTab: buildDropdownTabState({
      currentDropdownValues,
      dropdownForm,
      dropdownKeys,
      selectedDropdown,
      setDropdownForm,
      setSelectedDropdown,
      runMutation,
    }),
    holidaysTab: buildHolidaysTabState({
      holidayCalendars: configData?.holidayCalendars ?? [],
      holidayForm,
      setHolidayForm,
      runMutation,
    }),
    rolesTab: buildRolesTabState({
      principalSuggestions,
      roleOptions,
      roleScopeForm,
      roleScopes: configData?.roleScopes ?? [],
      setRoleScopeForm,
      runMutation,
    }),
    accessTab: buildAccessTabState({
      accessReviewDrafts,
      activeAgreementCount: configData?.userAgreements.length ?? 0,
      agreementForm,
      assignmentPrincipalSuggestions,
      pendingAccessRequests,
      reviewedAccessRequestCount: reviewedAccessRequests.length,
      roleAssignmentForm,
      roleAssignments: configData?.roleAssignments ?? [],
      roleOptions,
      setAccessReviewDrafts,
      setAgreementForm,
      setRoleAssignmentForm,
      runMutation,
    }),
    notificationsTab: buildNotificationsTabState({
      notificationChannels,
      notificationEvents: configData?.notificationEvents ?? [],
      notificationForm,
      notificationRules: configData?.notificationRules ?? [],
      notificationTriggers,
      setNotificationForm,
      defaultTrigger: DEFAULT_NOTIFICATION_TRIGGERS[0],
      defaultChannel: DEFAULT_NOTIFICATION_CHANNELS[0],
      runMutation,
    }),
    approvalPoliciesTab: buildApprovalPoliciesTabState({
      approvalPolicies: configData?.approvalPolicies ?? [],
      approvalPolicyForm,
      setApprovalPolicyForm,
      runMutation,
    }),
    slaTab: buildSlaTabState({
      slaForm,
      slaProfiles: configData?.slaProfiles ?? [],
      setSlaForm,
      runMutation,
    }),
    operationsTab: buildOperationsTabState({
      exportJobs: configData?.exportJobs ?? [],
      onRunSlaScan: handleRunSlaScan,
      runMutation,
    }),
  };
}

function formatError(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}
