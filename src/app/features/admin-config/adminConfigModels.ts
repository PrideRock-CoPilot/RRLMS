/**
 * Breadcrumbs: src > app > features > admin-config > adminConfigModels
 * Purpose: Define the AdminConfig tab metadata, form state shapes, and default factories used by the route and tab components.
 * Public contract: Exports AdminConfig view-model types and defaults consumed by the AdminConfig page and feature components.
 */

export type TabType =
  | "dropdowns"
  | "holidays"
  | "roles"
  | "access"
  | "approvalPolicies"
  | "notifications"
  | "sla"
  | "ops";

export type DropdownFormState = {
  display_value: string;
  start_date: string;
  end_date: string;
};

export type HolidayFormState = {
  calendar_code: string;
  market_state: string;
  name: string;
  holiday_date: string;
  is_recurring: boolean;
};

export type RoleScopeFormState = {
  principal: string;
  role: string;
  lob: string;
  state: string;
  submission_state: string;
};

export type RoleAssignmentFormState = {
  assignment_type: string;
  principal_identifier: string;
  role_name: string;
  effective_from: string;
  effective_until: string;
  reason: string;
};

export type AgreementFormState = {
  agreement_type: string;
  title: string;
  content: string;
  version: string;
  effective_from: string;
  effective_until: string;
  requires_acceptance: boolean;
};

export type NotificationFormState = {
  code: string;
  trigger_event: string;
  channel: string;
  recipients: string;
};

export type ApprovalPolicyFormState = {
  code: string;
  name: string;
  description: string;
  approval_mode: "SEQUENTIAL" | "ALL" | "ANY";
  any_activation_strategy: "ALL_AT_ONCE" | "PRIMARY_SUBSET_FIRST";
  minimum_approvals: string;
  reminder_delay_days: string;
  reminder_interval_days: string;
  escalation_delay_days: string;
  escalation_targets_text: string;
  default_delegate_targets_text: string;
};

export type SlaFormState = {
  code: string;
  name: string;
  description: string;
  review_days: string;
  submission_days: string;
  active: boolean;
};

export type AccessReviewDraft = {
  approvedRole: string;
  reviewerComments: string;
};

// Section: admin-config defaults and tab metadata

export const ADMIN_CONFIG_TABS: Array<{ id: TabType; label: string }> = [
  { id: "dropdowns", label: "Dropdown Values" },
  { id: "holidays", label: "Holiday Calendars" },
  { id: "roles", label: "Role Scopes" },
  { id: "access", label: "Access Control" },
  { id: "approvalPolicies", label: "Approval Policies" },
  { id: "notifications", label: "Notifications" },
  { id: "sla", label: "SLA Profiles" },
  { id: "ops", label: "Operations" },
];

export const DROPDOWN_OPTIONS = [
  { key: "payor", label: "Payor" },
  { key: "state", label: "State" },
  { key: "lob", label: "Line of Business" },
  { key: "frequency", label: "Frequency" },
  { key: "filingBasis", label: "Filing Basis" },
  { key: "submissionChannel", label: "Submission Channel" },
  { key: "regulatoryBody", label: "Regulatory Body" },
] as const;

export function todayIso() {
  return new Date().toISOString().split("T")[0];
}

export function createDropdownFormState(): DropdownFormState {
  return { display_value: "", start_date: todayIso(), end_date: "" };
}

export function createHolidayFormState(): HolidayFormState {
  return {
    calendar_code: "",
    market_state: "",
    name: "",
    holiday_date: todayIso(),
    is_recurring: false,
  };
}

export function createRoleScopeFormState(): RoleScopeFormState {
  return {
    principal: "",
    role: "ANALYST",
    lob: "",
    state: "",
    submission_state: "",
  };
}

export function createRoleAssignmentFormState(): RoleAssignmentFormState {
  return {
    assignment_type: "USER",
    principal_identifier: "",
    role_name: "ANALYST",
    effective_from: todayIso(),
    effective_until: "",
    reason: "",
  };
}

export function createAgreementFormState(): AgreementFormState {
  return {
    agreement_type: "TERMS_OF_SERVICE",
    title: "RRLMS User Agreement",
    content:
      "By using RRLMS, you agree to handle regulatory reporting data in accordance with company policy and applicable law.",
    version: "1.0",
    effective_from: todayIso(),
    effective_until: "",
    requires_acceptance: true,
  };
}

export function createNotificationFormState(
  triggerEvent: string,
  channel: string,
): NotificationFormState {
  return {
    code: "",
    trigger_event: triggerEvent,
    channel,
    recipients: "",
  };
}

export function createApprovalPolicyFormState(): ApprovalPolicyFormState {
  return {
    code: "",
    name: "",
    description: "",
    approval_mode: "SEQUENTIAL",
    any_activation_strategy: "ALL_AT_ONCE",
    minimum_approvals: "1",
    reminder_delay_days: "0",
    reminder_interval_days: "0",
    escalation_delay_days: "0",
    escalation_targets_text: "",
    default_delegate_targets_text: "",
  };
}

export function createSlaFormState(): SlaFormState {
  return {
    code: "",
    name: "",
    description: "",
    review_days: "3",
    submission_days: "5",
    active: true,
  };
}
