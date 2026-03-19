import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { LoadingScreen } from "../components/ui/LoadingScreen";
import {
  archiveAdminExportJob,
  createAdminDropdownValue,
  createHolidayCalendarEntry,
  createNotificationRule,
  createRoleAssignment,
  createRoleScope,
  createSlaProfile,
  createUserAgreement,
  deactivateRoleAssignment,
  deactivateAdminDropdownValue,
  fetchAdminConfig,
  reviewAccessRequest,
  runSlaScan,
} from "../lib/rrlmsApi";
import {
  NOTIFICATION_CHANNELS as DEFAULT_NOTIFICATION_CHANNELS,
  NOTIFICATION_TRIGGERS as DEFAULT_NOTIFICATION_TRIGGERS,
  ROLE_OPTIONS as DEFAULT_ROLE_OPTIONS,
} from "../lib/domain";
import type { AdminConfigData } from "../lib/rrlmsModels";

type TabType = "dropdowns" | "holidays" | "roles" | "access" | "notifications" | "sla" | "ops";

const DROPDOWN_OPTIONS = [
  { key: "payor", label: "Payor" },
  { key: "state", label: "State" },
  { key: "lob", label: "Line of Business" },
  { key: "frequency", label: "Frequency" },
  { key: "filingBasis", label: "Filing Basis" },
  { key: "submissionChannel", label: "Submission Channel" },
  { key: "regulatoryBody", label: "Regulatory Body" },
] as const;

function todayIso() {
  return new Date().toISOString().split("T")[0];
}

export function AdminConfig() {
  const [activeTab, setActiveTab] = useState<TabType>("dropdowns");
  const [configData, setConfigData] = useState<AdminConfigData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");

  const [selectedDropdown, setSelectedDropdown] = useState<string>("payor");
  const [dropdownForm, setDropdownForm] = useState({
    display_value: "",
    start_date: todayIso(),
    end_date: "",
  });

  const [holidayForm, setHolidayForm] = useState({
    calendar_code: "",
    market_state: "",
    name: "",
    holiday_date: todayIso(),
    is_recurring: false,
  });

  const [roleScopeForm, setRoleScopeForm] = useState({
    principal: "",
    role: "ANALYST",
    lob: "",
    state: "",
    submission_state: "",
  });
  const [roleAssignmentForm, setRoleAssignmentForm] = useState({
    assignment_type: "USER",
    principal_identifier: "",
    role_name: "ANALYST",
    effective_from: todayIso(),
    effective_until: "",
    reason: "",
  });
  const [agreementForm, setAgreementForm] = useState({
    agreement_type: "TERMS_OF_SERVICE",
    title: "RRLMS User Agreement",
    content:
      "By using RRLMS, you agree to handle regulatory reporting data in accordance with company policy and applicable law.",
    version: "1.0",
    effective_from: todayIso(),
    effective_until: "",
    requires_acceptance: true,
  });
  const [accessReviewDrafts, setAccessReviewDrafts] = useState<
    Record<string, { approvedRole: string; reviewerComments: string }>
  >({});

  const [notificationForm, setNotificationForm] = useState({
    code: "",
    trigger_event: DEFAULT_NOTIFICATION_TRIGGERS[0],
    channel: DEFAULT_NOTIFICATION_CHANNELS[0],
    recipients: "",
  });

  const [slaForm, setSlaForm] = useState({
    code: "",
    name: "",
    description: "",
    review_days: "3",
    submission_days: "5",
    active: true,
  });

  async function loadConfig() {
    setIsLoading(true);
    try {
      const data = await fetchAdminConfig();
      setConfigData(data);
      setErrorMessage("");

      const availableKeys = Object.keys(data.dropdowns);
      if (availableKeys.length > 0 && !availableKeys.includes(selectedDropdown)) {
        setSelectedDropdown(availableKeys[0]);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to load admin configuration.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadConfig();
  }, []);

  const currentDropdownValues = useMemo(
    () => configData?.dropdowns[selectedDropdown] ?? [],
    [configData, selectedDropdown],
  );
  const roleOptions = useMemo(
    () =>
      configData?.availableRoles.length
        ? configData.availableRoles
        : [...DEFAULT_ROLE_OPTIONS],
    [configData],
  );
  const notificationTriggers = useMemo(
    () =>
      configData?.availableNotificationTriggers.length
        ? configData.availableNotificationTriggers
        : [...DEFAULT_NOTIFICATION_TRIGGERS],
    [configData],
  );
  const notificationChannels = useMemo(
    () =>
      configData?.availableNotificationChannels.length
        ? configData.availableNotificationChannels
        : [...DEFAULT_NOTIFICATION_CHANNELS],
    [configData],
  );

  const principalSuggestions = useMemo(
    () => {
      const directoryUsers = configData?.directoryUsers ?? [];
      const directoryGroups = configData?.directoryGroups ?? [];
      return [
        ...directoryUsers.map((user) => `${user.email} • ${user.displayName}`),
        ...directoryGroups.map((group) => `${group.displayName} • Group`),
      ];
    },
    [configData],
  );

  const assignmentPrincipalSuggestions = useMemo(
    () => {
      if (roleAssignmentForm.assignment_type === "GROUP") {
        return (configData?.directoryGroups ?? []).map(
          (group) => `${group.displayName} - Group`,
        );
      }

      return (configData?.directoryUsers ?? []).map(
        (user) => `${user.email} - ${user.displayName}`,
      );
    },
    [configData, roleAssignmentForm.assignment_type],
  );

  const pendingAccessRequests = useMemo(
    () =>
      (configData?.accessRequests ?? []).filter(
        (request) => request.requestStatus === "PENDING",
      ),
    [configData],
  );

  const reviewedAccessRequests = useMemo(
    () =>
      (configData?.accessRequests ?? []).filter(
        (request) => request.requestStatus !== "PENDING",
      ),
    [configData],
  );

  async function handleCreateDropdownValue() {
    try {
      await createAdminDropdownValue({
        config_type: selectedDropdown,
        display_value: dropdownForm.display_value,
        start_date: dropdownForm.start_date,
        end_date: dropdownForm.end_date || null,
      });
      setNotice("Dropdown value created successfully.");
      setDropdownForm({ display_value: "", start_date: todayIso(), end_date: "" });
      await loadConfig();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to create dropdown value.");
    }
  }

  async function handleDeactivateDropdownValue(configValueId: string) {
    try {
      await deactivateAdminDropdownValue(configValueId, { end_date: todayIso() });
      setNotice("Dropdown value deactivated successfully.");
      await loadConfig();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to deactivate dropdown value.");
    }
  }

  async function handleCreateHoliday() {
    try {
      await createHolidayCalendarEntry(holidayForm);
      setNotice("Holiday calendar entry created successfully.");
      setHolidayForm({
        calendar_code: "",
        market_state: "",
        name: "",
        holiday_date: todayIso(),
        is_recurring: false,
      });
      await loadConfig();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to create holiday calendar entry.");
    }
  }

  async function handleCreateRoleScope() {
    try {
      await createRoleScope({
        principal: roleScopeForm.principal,
        role: roleScopeForm.role,
        lob: roleScopeForm.lob || null,
        state: roleScopeForm.state || null,
        submission_state: roleScopeForm.submission_state || null,
      });
      setNotice("Role scope created successfully.");
      setRoleScopeForm({
        principal: "",
        role: "ANALYST",
        lob: "",
        state: "",
        submission_state: "",
      });
      await loadConfig();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to create role scope.");
    }
  }

  async function handleCreateRoleAssignment() {
    try {
      await createRoleAssignment({
        assignment_type: roleAssignmentForm.assignment_type,
        principal_identifier: roleAssignmentForm.principal_identifier,
        role_name: roleAssignmentForm.role_name,
        effective_from: roleAssignmentForm.effective_from,
        effective_until: roleAssignmentForm.effective_until || null,
        reason: roleAssignmentForm.reason,
      });
      setNotice("Role assignment created successfully.");
      setRoleAssignmentForm({
        assignment_type: "USER",
        principal_identifier: "",
        role_name: "ANALYST",
        effective_from: todayIso(),
        effective_until: "",
        reason: "",
      });
      await loadConfig();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to create role assignment.");
    }
  }

  async function handleDeactivateRoleAssignment(assignmentId: string) {
    try {
      await deactivateRoleAssignment(assignmentId);
      setNotice("Role assignment revoked successfully.");
      await loadConfig();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to revoke role assignment.");
    }
  }

  async function handleReviewAccessRequest(requestId: string, decision: "APPROVED" | "DENIED") {
    const draft = accessReviewDrafts[requestId] ?? {
      approvedRole: "ANALYST",
      reviewerComments: "",
    };

    try {
      await reviewAccessRequest(requestId, {
        request_status: decision,
        approved_role: decision === "APPROVED" ? draft.approvedRole : null,
        reviewer_comments: draft.reviewerComments,
      });
      setNotice(`Access request ${decision === "APPROVED" ? "approved" : "denied"} successfully.`);
      await loadConfig();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to review access request.");
    }
  }

  async function handleCreateUserAgreement() {
    try {
      await createUserAgreement({
        agreement_type: agreementForm.agreement_type,
        title: agreementForm.title,
        content: agreementForm.content,
        version: agreementForm.version,
        effective_from: agreementForm.effective_from,
        effective_until: agreementForm.effective_until || null,
        requires_acceptance: agreementForm.requires_acceptance,
      });
      setNotice("User agreement created successfully.");
      await loadConfig();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to create user agreement.");
    }
  }

  async function handleCreateNotificationRule() {
    try {
      await createNotificationRule(notificationForm);
      setNotice("Notification rule created successfully.");
      setNotificationForm({
        code: "",
        trigger_event: DEFAULT_NOTIFICATION_TRIGGERS[0],
        channel: DEFAULT_NOTIFICATION_CHANNELS[0],
        recipients: "",
      });
      await loadConfig();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to create notification rule.");
    }
  }

  async function handleCreateSlaProfile() {
    try {
      await createSlaProfile({
        code: slaForm.code,
        name: slaForm.name,
        description: slaForm.description,
        review_days: Number(slaForm.review_days),
        submission_days: Number(slaForm.submission_days),
        active: slaForm.active,
      });
      setNotice("SLA profile created successfully.");
      setSlaForm({
        code: "",
        name: "",
        description: "",
        review_days: "3",
        submission_days: "5",
        active: true,
      });
      await loadConfig();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to create SLA profile.");
    }
  }

  async function handleRunSlaScan() {
    try {
      const result = await runSlaScan();
      setNotice(
        `SLA scan completed. ${result.overdue_submissions} overdue submissions, ${result.overdue_approvals} overdue approvals, ${result.overdue_tasks} overdue tasks, ${result.queued_events} notification events queued.`,
      );
      await loadConfig();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to run SLA scan.");
    }
  }

  async function handleArchiveExportJob(exportJobId: string) {
    try {
      await archiveAdminExportJob(exportJobId);
      setNotice("Export job archived successfully.");
      await loadConfig();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to archive export job.");
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6 rounded bg-white/60 px-4 py-3">
        <p className="text-sm text-gray-700">
          Databricks-managed identity is the authentication source. Admin configuration updates are persisted through the RRLMS API and captured in the audit log.
        </p>
      </div>

      <h2 className="mb-6 text-2xl font-semibold text-gray-800">Admin Configuration</h2>

      {notice && (
        <div className="mb-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      {errorMessage && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="mb-6 rounded-lg bg-white shadow">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {[
              ["dropdowns", "Dropdown Values"],
              ["holidays", "Holiday Calendars"],
              ["roles", "Role Scopes"],
              ["access", "Access Control"],
              ["notifications", "Notifications"],
              ["sla", "SLA Profiles"],
              ["ops", "Operations"],
            ].map(([tab, label]) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as TabType)}
                className={`border-b-2 px-6 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab
                    ? "border-[#2d8b5f] text-[#2d8b5f]"
                    : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {isLoading ? (
            <LoadingScreen message="Loading admin configuration..." minHeight="400px" />
          ) : (
            <>
              {activeTab === "dropdowns" && (
                <div>
                  <div className="mb-6">
                    <p className="mb-4 text-sm text-gray-600">
                      Manage dropdown values used throughout the system with effective date tracking. Inactive values remain historically visible for auditability.
                    </p>

                    <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
                      <label htmlFor="admin-dropdown-selector" className="mb-2 block text-sm font-medium text-gray-700">
                        Select Dropdown to Manage
                      </label>
                      <select
                        id="admin-dropdown-selector"
                        value={selectedDropdown}
                        onChange={(event) => setSelectedDropdown(event.target.value)}
                        className="w-full rounded border border-gray-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                        title="Select dropdown type"
                      >
                        {DROPDOWN_OPTIONS.filter(
                          (option) => option.key in (configData?.dropdowns ?? {}),
                        ).map((option) => (
                          <option key={option.key} value={option.key}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mb-6 rounded-lg border border-gray-200 bg-white p-6">
                      <h3 className="mb-4 font-semibold text-gray-800">Add New Value</h3>
                      <div className="mb-4 grid grid-cols-3 gap-4">
                        <div>
                          <label className="mb-1 block text-sm text-gray-700">Value</label>
                          <input
                            type="text"
                            value={dropdownForm.display_value}
                            onChange={(event) =>
                              setDropdownForm({ ...dropdownForm, display_value: event.target.value })
                            }
                            placeholder="Enter value..."
                            className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-sm text-gray-700">Start Date</label>
                          <input
                            type="date"
                            value={dropdownForm.start_date}
                            onChange={(event) =>
                              setDropdownForm({ ...dropdownForm, start_date: event.target.value })
                            }
                            title="Dropdown start date"
                            className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-sm text-gray-700">End Date (Optional)</label>
                          <input
                            type="date"
                            value={dropdownForm.end_date}
                            onChange={(event) =>
                              setDropdownForm({ ...dropdownForm, end_date: event.target.value })
                            }
                            title="Dropdown end date"
                            className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                          />
                        </div>
                      </div>
                      <button
                        onClick={() => void handleCreateDropdownValue()}
                        className="flex items-center gap-2 rounded bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
                      >
                        <Plus className="h-4 w-4" />
                        Add Value
                      </button>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                    <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
                      <h3 className="font-semibold text-gray-800">
                        Current Values - {DROPDOWN_OPTIONS.find((option) => option.key === selectedDropdown)?.label ?? selectedDropdown}
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="border-b border-gray-200 bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Value</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Start Date</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">End Date</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Created By</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Created At</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Status</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {currentDropdownValues.map((item) => (
                            <tr key={item.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-medium text-gray-700">{item.value}</td>
                              <td className="px-4 py-3 text-sm text-gray-700">{item.startDate}</td>
                              <td className="px-4 py-3 text-sm text-gray-700">{item.endDate ?? "-"}</td>
                              <td className="px-4 py-3 text-sm text-gray-700">{item.createdBy}</td>
                              <td className="px-4 py-3 text-sm text-gray-700">{item.createdAt}</td>
                              <td className="px-4 py-3 text-sm">
                                <span
                                  className={`rounded px-2 py-1 text-xs ${
                                    item.endDate
                                      ? "bg-red-100 text-red-800"
                                      : "bg-green-100 text-green-800"
                                  }`}
                                >
                                  {item.endDate ? "Inactive" : "Active"}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-sm">
                                {!item.endDate && (
                                  <button
                                    onClick={() => void handleDeactivateDropdownValue(item.id)}
                                    className="flex items-center gap-1 text-red-600 hover:text-red-800"
                                    title="Deactivate value"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "holidays" && (
                <div>
                  <div className="mb-6">
                    <p className="mb-4 text-sm text-gray-600">
                      Configure holiday calendars by market or state so SLA calculations can exclude non-working days.
                    </p>
                    <div className="mb-4 grid grid-cols-4 gap-4">
                      <input
                        type="text"
                        placeholder="Code (e.g., US_MN)"
                        value={holidayForm.calendar_code}
                        onChange={(event) =>
                          setHolidayForm({ ...holidayForm, calendar_code: event.target.value })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                      <input
                        type="text"
                        placeholder="State"
                        value={holidayForm.market_state}
                        onChange={(event) =>
                          setHolidayForm({ ...holidayForm, market_state: event.target.value })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                      <input
                        type="text"
                        placeholder="Calendar Name"
                        value={holidayForm.name}
                        onChange={(event) =>
                          setHolidayForm({ ...holidayForm, name: event.target.value })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                      <input
                        type="date"
                        value={holidayForm.holiday_date}
                        onChange={(event) =>
                          setHolidayForm({ ...holidayForm, holiday_date: event.target.value })
                        }
                        title="Holiday date"
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                    </div>
                    <button
                      onClick={() => void handleCreateHoliday()}
                      className="rounded bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
                    >
                      Create Calendar Entry
                    </button>
                  </div>

                  <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                    <table className="w-full">
                      <thead className="border-b border-gray-200 bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Code</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">State</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Name</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Dates</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Holiday Dates</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {configData?.holidayCalendars.map((calendar) => (
                          <tr key={`${calendar.code}-${calendar.marketState}-${calendar.name}`} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-700">{calendar.code}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{calendar.marketState}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{calendar.name}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{calendar.dates}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">
                              {calendar.holidayDates.join(", ")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "roles" && (
                <div>
                  <div className="mb-6">
                    <p className="mb-4 text-sm text-gray-600">
                      Define role-based access control by assigning principals to roles with optional LOB, state, and submission-state scoping.
                    </p>
                    <div className="mb-2 grid grid-cols-2 gap-4">
                      <div>
                        <input
                          list="admin-principal-suggestions"
                          type="text"
                          placeholder="Principal ID"
                          value={roleScopeForm.principal}
                          onChange={(event) =>
                            setRoleScopeForm({ ...roleScopeForm, principal: event.target.value })
                          }
                          className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                        />
                        <datalist id="admin-principal-suggestions">
                          {principalSuggestions.map((suggestion) => (
                            <option key={suggestion} value={suggestion.split(" • ")[0]} />
                          ))}
                        </datalist>
                      </div>
                      <select
                        value={roleScopeForm.role}
                        onChange={(event) =>
                          setRoleScopeForm({ ...roleScopeForm, role: event.target.value })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                        title="Select role"
                      >
                        {roleOptions.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="LOB (optional)"
                        value={roleScopeForm.lob}
                        onChange={(event) =>
                          setRoleScopeForm({ ...roleScopeForm, lob: event.target.value })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                      <input
                        type="text"
                        placeholder="State (optional)"
                        value={roleScopeForm.state}
                        onChange={(event) =>
                          setRoleScopeForm({ ...roleScopeForm, state: event.target.value })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Submission State (optional)"
                      value={roleScopeForm.submission_state}
                      onChange={(event) =>
                        setRoleScopeForm({ ...roleScopeForm, submission_state: event.target.value })
                      }
                      className="mb-4 w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                    />
                    <button
                      onClick={() => void handleCreateRoleScope()}
                      className="rounded bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
                    >
                      Create Scope
                    </button>
                  </div>

                  <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                    <table className="w-full">
                      <thead className="border-b border-gray-200 bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Principal</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Role</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">LOB</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">State</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Sub State</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {configData?.roleScopes.map((scope) => (
                          <tr key={scope.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-700">{scope.principal}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{scope.role}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{scope.lob}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{scope.state}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{scope.submissionState}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "access" && (
                <div className="space-y-6">
                  <div className="rounded-lg border border-[#d6e9df] bg-[#f5fbf8] p-4 text-sm text-gray-700">
                    Create users and groups in Databricks or Microsoft Entra ID first. Use this
                    tab to assign RRLMS roles, review access requests, and manage user
                    agreements.
                  </div>

                  <div className="rounded-lg border border-gray-200 bg-white p-6">
                    <h3 className="font-semibold text-gray-800">Create Role Assignment</h3>
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <select
                        value={roleAssignmentForm.assignment_type}
                        onChange={(event) =>
                          setRoleAssignmentForm({
                            ...roleAssignmentForm,
                            assignment_type: event.target.value,
                            principal_identifier: "",
                          })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                        title="Assignment type"
                      >
                        <option value="USER">User</option>
                        <option value="GROUP">Group</option>
                      </select>
                      <input
                        list="admin-assignment-principal-suggestions"
                        type="text"
                        placeholder={
                          roleAssignmentForm.assignment_type === "GROUP"
                            ? "Databricks group display name"
                            : "user@company.com"
                        }
                        value={roleAssignmentForm.principal_identifier}
                        onChange={(event) =>
                          setRoleAssignmentForm({
                            ...roleAssignmentForm,
                            principal_identifier: event.target.value,
                          })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                      <datalist id="admin-assignment-principal-suggestions">
                        {assignmentPrincipalSuggestions.map((suggestion) => (
                          <option key={suggestion} value={suggestion.split(" - ")[0]} />
                        ))}
                      </datalist>
                      <select
                        value={roleAssignmentForm.role_name}
                        onChange={(event) =>
                          setRoleAssignmentForm({
                            ...roleAssignmentForm,
                            role_name: event.target.value,
                          })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                        title="Assignment role"
                      >
                        {roleOptions.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                      <input
                        type="date"
                        value={roleAssignmentForm.effective_from}
                        onChange={(event) =>
                          setRoleAssignmentForm({
                            ...roleAssignmentForm,
                            effective_from: event.target.value,
                          })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                        title="Assignment start date"
                      />
                      <input
                        type="date"
                        value={roleAssignmentForm.effective_until}
                        onChange={(event) =>
                          setRoleAssignmentForm({
                            ...roleAssignmentForm,
                            effective_until: event.target.value,
                          })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                        title="Assignment end date"
                      />
                      <textarea
                        value={roleAssignmentForm.reason}
                        onChange={(event) =>
                          setRoleAssignmentForm({
                            ...roleAssignmentForm,
                            reason: event.target.value,
                          })
                        }
                        rows={3}
                        placeholder="Why this user or group needs access."
                        className="md:col-span-2 rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                    </div>
                    <button
                      onClick={() => void handleCreateRoleAssignment()}
                      className="mt-4 rounded bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
                    >
                      Create Role Assignment
                    </button>
                  </div>

                  <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                    <table className="w-full">
                      <thead className="border-b border-gray-200 bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Principal</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Type</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Role</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Dates</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {(configData?.roleAssignments ?? []).map((assignment) => (
                          <tr key={assignment.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-700">{assignment.principalIdentifier}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{assignment.assignmentType}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{assignment.roleName}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">
                              <div>{assignment.effectiveFrom}</div>
                              <div className="text-xs text-gray-500">{assignment.effectiveUntil ?? "No end date"}</div>
                            </td>
                            <td className="px-4 py-3 text-sm">
                              {assignment.isActive && (
                                <button
                                  onClick={() => void handleDeactivateRoleAssignment(assignment.id)}
                                  className="flex items-center gap-1 text-red-600 hover:text-red-800"
                                  title="Deactivate role assignment"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="grid gap-6 xl:grid-cols-2">
                    <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-6">
                      <h3 className="font-semibold text-gray-800">Pending Access Requests</h3>
                      {pendingAccessRequests.map((request) => {
                        const approvedRole =
                          accessReviewDrafts[request.id]?.approvedRole ??
                          request.requestedRole ??
                          "ANALYST";
                        const reviewerComments =
                          accessReviewDrafts[request.id]?.reviewerComments ?? "";

                        return (
                          <div key={request.id} className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                            <div className="font-medium text-gray-900">
                              {request.requesterName || request.requesterEmail}
                            </div>
                            <div className="text-sm text-gray-600">{request.requesterEmail}</div>
                            <p className="mt-2 text-sm text-gray-700">{request.businessJustification}</p>
                            <div className="mt-3 grid gap-3">
                              <select
                                value={approvedRole}
                                onChange={(event) =>
                                  setAccessReviewDrafts({
                                    ...accessReviewDrafts,
                                    [request.id]: {
                                      approvedRole: event.target.value,
                                      reviewerComments,
                                    },
                                  })
                                }
                                className="rounded border border-gray-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                                title="Approved role"
                              >
                                {roleOptions
                                  .filter((role) => role !== "REQUESTER")
                                  .map((role) => (
                                    <option key={role} value={role}>
                                      {role}
                                    </option>
                                  ))}
                              </select>
                              <textarea
                                value={reviewerComments}
                                onChange={(event) =>
                                  setAccessReviewDrafts({
                                    ...accessReviewDrafts,
                                    [request.id]: {
                                      approvedRole,
                                      reviewerComments: event.target.value,
                                    },
                                  })
                                }
                                rows={3}
                                placeholder="Reviewer comments"
                                className="rounded border border-gray-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                              />
                            </div>
                            <div className="mt-3 flex gap-3">
                              <button
                                onClick={() => void handleReviewAccessRequest(request.id, "APPROVED")}
                                className="rounded bg-[#2d8b5f] px-4 py-2 text-sm text-white hover:bg-[#3d9b6f]"
                              >
                                Approve Request
                              </button>
                              <button
                                onClick={() => void handleReviewAccessRequest(request.id, "DENIED")}
                                className="rounded border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                              >
                                Deny Request
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      {pendingAccessRequests.length === 0 && (
                        <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
                          No pending access requests.
                        </div>
                      )}
                    </div>

                    <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-6">
                      <h3 className="font-semibold text-gray-800">User Agreements</h3>
                      <select
                        value={agreementForm.agreement_type}
                        onChange={(event) =>
                          setAgreementForm({ ...agreementForm, agreement_type: event.target.value })
                        }
                        className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                        title="Agreement type"
                      >
                        {["TERMS_OF_SERVICE", "PRIVACY_POLICY", "ACCEPTABLE_USE", "CUSTOM"].map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={agreementForm.title}
                        onChange={(event) =>
                          setAgreementForm({ ...agreementForm, title: event.target.value })
                        }
                        className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                        placeholder="Agreement title"
                      />
                      <input
                        type="text"
                        value={agreementForm.version}
                        onChange={(event) =>
                          setAgreementForm({ ...agreementForm, version: event.target.value })
                        }
                        className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                        placeholder="Version"
                      />
                      <textarea
                        value={agreementForm.content}
                        onChange={(event) =>
                          setAgreementForm({ ...agreementForm, content: event.target.value })
                        }
                        rows={5}
                        className="w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                        placeholder="Agreement content"
                      />
                      <button
                        onClick={() => void handleCreateUserAgreement()}
                        className="rounded bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
                      >
                        Create User Agreement
                      </button>
                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
                        Active agreements: {configData?.userAgreements.length ?? 0}. Reviewed access requests: {reviewedAccessRequests.length}.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "notifications" && (
                <div>
                  <div className="mb-6">
                    <p className="mb-4 text-sm text-gray-600">
                      Configure notification rules to alert users about important submission, task, and approval events.
                    </p>
                    <div className="mb-4 grid grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Rule Code"
                        value={notificationForm.code}
                        onChange={(event) =>
                          setNotificationForm({ ...notificationForm, code: event.target.value })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                      <select
                        value={notificationForm.trigger_event}
                        onChange={(event) =>
                          setNotificationForm({
                            ...notificationForm,
                            trigger_event: event.target.value,
                          })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                        title="Select trigger event"
                      >
                        {notificationTriggers.map((trigger) => (
                          <option key={trigger} value={trigger}>
                            {trigger}
                          </option>
                        ))}
                      </select>
                      <select
                        value={notificationForm.channel}
                        onChange={(event) =>
                          setNotificationForm({ ...notificationForm, channel: event.target.value })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                        title="Select notification channel"
                      >
                        {notificationChannels.map((channel) => (
                          <option key={channel} value={channel}>
                            {channel}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Recipients (comma-separated)"
                        value={notificationForm.recipients}
                        onChange={(event) =>
                          setNotificationForm({
                            ...notificationForm,
                            recipients: event.target.value,
                          })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                    </div>
                    <button
                      onClick={() => void handleCreateNotificationRule()}
                      className="rounded bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
                    >
                      Create Rule
                    </button>
                  </div>

                  <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                    <table className="w-full">
                      <thead className="border-b border-gray-200 bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Code</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Trigger</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Channel</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Recipients</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {configData?.notificationRules.map((rule) => (
                          <tr key={rule.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-700">{rule.code}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{rule.trigger}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{rule.channel}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{rule.recipients}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-6 overflow-hidden rounded-lg border border-gray-200 bg-white">
                    <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
                      <h4 className="font-semibold text-gray-800">
                        Notification Delivery Status
                      </h4>
                    </div>
                    <table className="w-full">
                      <thead className="border-b border-gray-200 bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Trigger</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Channel</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Attempts</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Related Entity</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Created</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {configData?.notificationEvents.map((event) => (
                          <tr key={event.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-700">{event.trigger}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{event.channel}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{event.status}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{event.attempts}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{event.relatedEntity}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{event.createdAt}</td>
                          </tr>
                        ))}
                        {configData?.notificationEvents.length === 0 && (
                          <tr>
                            <td colSpan={6} className="px-4 py-6 text-center text-sm text-gray-500">
                              No notification events have been queued yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "sla" && (
                <div>
                  <div className="mb-6">
                    <p className="mb-4 text-sm text-gray-600">
                      Define SLA profiles that drive review and submission timelines for regulatory work.
                    </p>
                    <div className="mb-4 grid grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Profile Code"
                        value={slaForm.code}
                        onChange={(event) => setSlaForm({ ...slaForm, code: event.target.value })}
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                      <input
                        type="text"
                        placeholder="Profile Name"
                        value={slaForm.name}
                        onChange={(event) => setSlaForm({ ...slaForm, name: event.target.value })}
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                      <input
                        type="text"
                        placeholder="Description"
                        value={slaForm.description}
                        onChange={(event) =>
                          setSlaForm({ ...slaForm, description: event.target.value })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                      <input
                        type="number"
                        placeholder="Review Days"
                        value={slaForm.review_days}
                        onChange={(event) =>
                          setSlaForm({ ...slaForm, review_days: event.target.value })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                      <input
                        type="number"
                        placeholder="Submission Days"
                        value={slaForm.submission_days}
                        onChange={(event) =>
                          setSlaForm({ ...slaForm, submission_days: event.target.value })
                        }
                        className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
                      />
                    </div>
                    <button
                      onClick={() => void handleCreateSlaProfile()}
                      className="rounded bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
                    >
                      Create SLA Profile
                    </button>
                  </div>

                  <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                    <table className="w-full">
                      <thead className="border-b border-gray-200 bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Code</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Name</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Description</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Review Days</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Submission Days</th>
                          <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Active</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {configData?.slaProfiles.map((profile) => (
                          <tr key={profile.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-700">{profile.code}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{profile.name}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{profile.description}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{profile.reviewDays}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{profile.submissionDays}</td>
                            <td className="px-4 py-3 text-sm">
                              <span
                                className={`rounded px-2 py-1 text-xs ${
                                  profile.active
                                    ? "bg-green-100 text-green-800"
                                    : "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {profile.active ? "Yes" : "No"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "ops" && (
                <div className="space-y-4">
                  <div className="rounded-lg border border-gray-200 bg-white p-6">
                    <h4 className="mb-2 font-semibold text-gray-800">SLA Scan</h4>
                    <p className="mb-4 text-sm text-gray-600">
                      Run the backend workflow scan that recalculates overdue submission, task, and approval SLA states and queues any new alert events.
                    </p>
                    <button
                      onClick={() => void handleRunSlaScan()}
                      className="rounded bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
                    >
                      Run SLA Scan
                    </button>
                  </div>

                  <div className="rounded-lg border border-gray-200 bg-white p-6">
                    <h4 className="mb-2 font-semibold text-gray-800">Data Management</h4>
                    <p className="mb-4 text-sm text-gray-600">
                      Seed and scenario-reset operations were prototype utilities. Production-safe operational jobs should run from documented backend workflows, not from ad hoc UI actions.
                    </p>
                    <button
                      disabled
                      className="cursor-not-allowed rounded bg-gray-300 px-4 py-2 text-white"
                    >
                      Managed Outside This UI
                    </button>
                  </div>

                  <div className="rounded-lg border border-gray-200 bg-white p-6">
                    <h4 className="mb-2 font-semibold text-gray-800">Export Jobs</h4>
                    <p className="mb-4 text-sm text-gray-600">
                      Archive completed or obsolete export jobs to keep the operational queue focused on active artifacts.
                    </p>
                    <div className="overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                      <table className="w-full">
                        <thead className="border-b border-gray-200 bg-white">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Requested</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Type</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Format</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Status</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Requested By</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                          {configData?.exportJobs.map((job) => (
                            <tr key={job.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm text-gray-700">{job.requestedAt}</td>
                              <td className="px-4 py-3 text-sm text-gray-700">{job.type}</td>
                              <td className="px-4 py-3 text-sm text-gray-700">{job.format}</td>
                              <td className="px-4 py-3 text-sm text-gray-700">{job.status}</td>
                              <td className="px-4 py-3 text-sm text-gray-700">{job.requestedBy}</td>
                              <td className="px-4 py-3 text-sm">
                                <button
                                  type="button"
                                  data-testid={`archive-export-job-${job.id}`}
                                  onClick={() => void handleArchiveExportJob(job.id)}
                                  className="rounded bg-red-600 px-3 py-1.5 text-xs text-white hover:bg-red-700"
                                >
                                  Archive
                                </button>
                              </td>
                            </tr>
                          ))}
                          {configData?.exportJobs.length === 0 && (
                            <tr>
                              <td colSpan={6} className="px-4 py-6 text-center text-sm text-gray-500">
                                No active export jobs are available to archive.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
