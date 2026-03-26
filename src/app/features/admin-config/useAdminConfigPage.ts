/**
 * Breadcrumbs: src > app > features > admin-config > useAdminConfigPage
 * Purpose: Manage AdminConfig route state, reloads, and shared mutation handling outside the route component.
 * Public contract: Exports the AdminConfig page hook used by the route-level AdminConfig page.
 */
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import { fetchAdminConfig, type AccessRequestReviewResult } from "../../lib/rrlmsApi";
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
  buildRolesTabState,
  buildSlaTabState,
} from "./adminConfigTabState";
import { buildApprovalPoliciesTabState, buildOperationsTabState } from "./adminConfigPolicyOperationsState";
import {
  createApprovalPolicyFormState,
  createAgreementFormState,
  createDropdownFormState,
  createHolidayFormState,
  createNotificationFormState,
  DROPDOWN_OPTIONS,
  createRoleAssignmentFormState,
  createRoleScopeFormState,
  createSlaFormState,
  type AccessReviewDraft,
  type TabType,
} from "./adminConfigModels";
import { useTrackedCachedResource } from "../../lib/useTrackedCachedResource";
import {
  buildAdminConfigPageDerivedState,
  mergeReviewedAccessRequest,
  resolveRequestedAdminConfigTab,
} from "./adminConfigPageDerived";
import {
  createAdminConfigMutationRunner,
  runAdminConfigSlaScan,
} from "./adminConfigPageActions";

// Section: admin-config route state and actions

export function useAdminConfigPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const [activeTab, setActiveTabState] = useState<TabType>("dropdowns");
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
  const loadConfigRequest = useCallback(() => fetchAdminConfig(), []);
  const resource = useTrackedCachedResource<AdminConfigData>({
    cacheKey: "admin:config",
    scenario: "admin",
    label: "Loading admin configuration...",
    load: loadConfigRequest,
    onLoaded: (data) => {
      const availableKeys = Object.keys(data.dropdowns);
      const supportedKeys = DROPDOWN_OPTIONS.map((option) => option.key);
      if (
        availableKeys.length > 0 &&
        !availableKeys.includes(selectedDropdown) &&
        !supportedKeys.includes(selectedDropdown)
      ) {
        setSelectedDropdown(availableKeys[0]);
      }
    },
  });
  const configData = resource.data ?? null;
  const isLoading = resource.isLoading;
  const isRefreshing = resource.isRefreshing;
  const errorMessage = resource.errorMessage;
  const runMutation = createAdminConfigMutationRunner({
    loadConfig,
    setNotice,
    setErrorMessage: resource.setErrorMessage,
  });
  const derived = buildAdminConfigPageDerivedState({
    configData,
    selectedDropdown,
    assignmentType: roleAssignmentForm.assignment_type,
    defaultRoleOptions: DEFAULT_ROLE_OPTIONS,
    defaultNotificationTriggers: DEFAULT_NOTIFICATION_TRIGGERS,
    defaultNotificationChannels: DEFAULT_NOTIFICATION_CHANNELS,
  });

  useEffect(() => {
    const resolvedRequestedTab = resolveRequestedAdminConfigTab(requestedTab);
    if (resolvedRequestedTab) {
      setActiveTabState(resolvedRequestedTab);
    }
  }, [requestedTab]);

  function setActiveTab(nextTab: TabType) {
    setActiveTabState(nextTab);
    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.set("tab", nextTab);
    setSearchParams(nextSearchParams, { replace: true });
  }

  async function loadConfig(options?: { preserveContent?: boolean }) {
    await resource.refresh({ preserveData: options?.preserveContent !== false });
  }

  async function handleRunSlaScan() {
    await runAdminConfigSlaScan({
      loadConfig,
      setNotice,
      setErrorMessage: resource.setErrorMessage,
    });
  }

  function applyReviewedAccessRequest(
    reviewResult: AccessRequestReviewResult,
  ) {
    resource.setData((current) => mergeReviewedAccessRequest(current, reviewResult));
  }

  return {
    activeTab,
    setActiveTab,
    isLoading,
    isRefreshing,
    errorMessage,
    notice,
    dropdownTab: buildDropdownTabState({
      currentDropdownValues: derived.currentDropdownValues,
      dropdownForm,
      dropdownKeys: derived.dropdownKeys,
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
      principalSuggestions: derived.principalSuggestions,
      roleOptions: derived.roleOptions,
      roleScopeForm,
      roleScopes: configData?.roleScopes ?? [],
      setRoleScopeForm,
      runMutation,
    }),
    accessTab: buildAccessTabState({
      accessReviewDrafts,
      activeAgreementCount: configData?.userAgreements.length ?? 0,
      agreementForm,
      assignmentPrincipalSuggestions: derived.assignmentPrincipalSuggestions,
      pendingAccessRequests: derived.pendingAccessRequests,
      reviewedAccessRequestCount: derived.reviewedAccessRequests.length,
      roleAssignmentForm,
      roleAssignments: configData?.roleAssignments ?? [],
      roleOptions: derived.roleOptions,
      onAccessRequestReviewed: applyReviewedAccessRequest,
      setAccessReviewDrafts,
      setAgreementForm,
      setRoleAssignmentForm,
      runMutation,
    }),
    notificationsTab: buildNotificationsTabState({
      notificationChannels: derived.notificationChannels,
      notificationEvents: configData?.notificationEvents ?? [],
      notificationForm,
      notificationRules: configData?.notificationRules ?? [],
      notificationTriggers: derived.notificationTriggers,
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
