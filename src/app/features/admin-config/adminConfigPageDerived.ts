/**
 * Breadcrumbs: src > app > features > admin-config > admin config page derived
 * Purpose: Keep derived admin-config page data and access-review merge logic outside the route hook.
 * Public contract: Exports shared selectors and merge helpers used by useAdminConfigPage.
 */

import type { AccessRequestReviewResult } from "../../lib/rrlmsApi";
import type { AdminConfigData } from "../../lib/rrlmsModels";
import type { TabType } from "./adminConfigModels";

type DerivedArgs = {
  configData: AdminConfigData | null;
  selectedDropdown: string;
  assignmentType: string;
  defaultRoleOptions: string[];
  defaultNotificationTriggers: string[];
  defaultNotificationChannels: string[];
};

// Section: admin-config derived selectors

export function buildAdminConfigPageDerivedState({
  configData,
  selectedDropdown,
  assignmentType,
  defaultRoleOptions,
  defaultNotificationTriggers,
  defaultNotificationChannels,
}: DerivedArgs) {
  const dropdownKeys = Object.keys(configData?.dropdowns ?? {});
  const currentDropdownValues = configData?.dropdowns[selectedDropdown] ?? [];
  const roleOptions = configData?.availableRoles.length ? configData.availableRoles : defaultRoleOptions;
  const notificationTriggers = configData?.availableNotificationTriggers.length
    ? configData.availableNotificationTriggers
    : defaultNotificationTriggers;
  const notificationChannels = configData?.availableNotificationChannels.length
    ? configData.availableNotificationChannels
    : defaultNotificationChannels;
  const principalSuggestions = [
    ...(configData?.directoryUsers ?? []).map((user) => `${user.email} • ${user.displayName}`),
    ...(configData?.directoryGroups ?? []).map((group) => `${group.displayName} • Group`),
  ];
  const assignmentPrincipalSuggestions =
    assignmentType === "GROUP"
      ? (configData?.directoryGroups ?? []).map((group) => `${group.displayName} - Group`)
      : (configData?.directoryUsers ?? []).map((user) => `${user.email} - ${user.displayName}`);
  const pendingAccessRequests = (configData?.accessRequests ?? []).filter((request) => request.requestStatus === "PENDING");
  const reviewedAccessRequests = (configData?.accessRequests ?? []).filter((request) => request.requestStatus !== "PENDING");

  return {
    dropdownKeys,
    currentDropdownValues,
    roleOptions,
    notificationTriggers,
    notificationChannels,
    principalSuggestions,
    assignmentPrincipalSuggestions,
    pendingAccessRequests,
    reviewedAccessRequests,
  };
}

export function mergeReviewedAccessRequest(
  current: AdminConfigData | null,
  reviewResult: AccessRequestReviewResult,
): AdminConfigData | null {
  if (!current) {
    return current;
  }

  const accessRequests = current.accessRequests.map((request) =>
    request.id === reviewResult.accessRequest.id ? reviewResult.accessRequest : request,
  );
  const roleAssignments = reviewResult.roleAssignment
    ? [reviewResult.roleAssignment, ...current.roleAssignments.filter((assignment) => assignment.id !== reviewResult.roleAssignment?.id)]
    : current.roleAssignments;
  return { ...current, accessRequests, roleAssignments };
}

export function resolveRequestedAdminConfigTab(requestedTab: string | null): TabType | null {
  if (
    requestedTab === "dropdowns" ||
    requestedTab === "holidays" ||
    requestedTab === "roles" ||
    requestedTab === "access" ||
    requestedTab === "notifications" ||
    requestedTab === "approvalPolicies" ||
    requestedTab === "sla" ||
    requestedTab === "ops"
  ) {
    return requestedTab;
  }
  return null;
}
