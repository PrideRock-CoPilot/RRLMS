/**
 * Breadcrumbs: src > app > pages > AdminConfig
 * Purpose: Orchestrate the AdminConfig route while delegating state and tab rendering to focused feature modules.
 * Public contract: Exports the route-level page component for the AdminConfig feature.
 */
import {
  FormSkeleton,
  PageHeaderSkeleton,
  PageTabBarSkeleton,
  TableSkeleton,
} from "../components/ui/skeleton";
import { AdminConfigAccessTab } from "../features/admin-config/AdminConfigAccessTab";
import { AdminConfigApprovalPoliciesTab } from "../features/admin-config/AdminConfigApprovalPoliciesTab";
import { AdminConfigDropdownsTab } from "../features/admin-config/AdminConfigDropdownsTab";
import { AdminConfigHolidaysTab } from "../features/admin-config/AdminConfigHolidaysTab";
import { AdminConfigNotificationsTab } from "../features/admin-config/AdminConfigNotificationsTab";
import { AdminConfigOperationsTab } from "../features/admin-config/AdminConfigOperationsTab";
import { AdminConfigRolesTab } from "../features/admin-config/AdminConfigRolesTab";
import { AdminConfigSlaTab } from "../features/admin-config/AdminConfigSlaTab";
import { AdminConfigTabs } from "../features/admin-config/AdminConfigTabs";
import { useAdminConfigPage } from "../features/admin-config/useAdminConfigPage";

export function AdminConfig() {
  const page = useAdminConfigPage();

  if (page.isLoading) {
    return (
      <div className="p-6">
        <PageHeaderSkeleton showBanner />
        <div className="mb-6 rounded-lg bg-white shadow">
          <div className="border-b border-gray-200 px-6 py-4">
            <PageTabBarSkeleton tabs={8} />
          </div>
          <div className="space-y-6 p-6">
            <div className="grid gap-6 xl:grid-cols-2">
              <FormSkeleton fields={3} />
              <FormSkeleton fields={3} />
            </div>
            <TableSkeleton rows={6} columns={7} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 rounded bg-white/60 px-4 py-3">
        <p className="text-sm text-gray-700">
          Databricks-managed identity is the authentication source. Admin
          configuration updates are persisted through the RRLMS API and captured
          in the audit log.
        </p>
      </div>

      <h2 className="mb-6 text-2xl font-semibold text-gray-800">
        Admin Configuration
      </h2>

      {page.notice && (
        <div className="mb-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {page.notice}
        </div>
      )}

      {page.isRefreshing && !page.isLoading && (
        <div className="mb-4 rounded-md border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-700">
          Refreshing Databricks-backed configuration. Current values stay visible while new data loads.
        </div>
      )}

      {page.errorMessage && (
        <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {page.errorMessage}
        </div>
      )}
      <div className="mb-6 rounded-lg bg-white shadow">
        <div className="border-b border-gray-200">
          <AdminConfigTabs
            activeTab={page.activeTab}
            onChange={page.setActiveTab}
          />
        </div>
        <div className="p-6">
          <>
            {page.activeTab === "dropdowns" && (
              <AdminConfigDropdownsTab
                currentDropdownValues={page.dropdownTab.currentDropdownValues}
                dropdownForm={page.dropdownTab.dropdownForm}
                dropdownKeys={page.dropdownTab.dropdownKeys}
                onCreate={page.dropdownTab.onCreate}
                onDeactivate={page.dropdownTab.onDeactivate}
                onDropdownFormChange={page.dropdownTab.setDropdownForm}
                onSelectedDropdownChange={
                  page.dropdownTab.setSelectedDropdown
                }
                selectedDropdown={page.dropdownTab.selectedDropdown}
              />
            )}
            {page.activeTab === "holidays" && (
              <AdminConfigHolidaysTab
                holidayCalendars={page.holidaysTab.holidayCalendars}
                holidayForm={page.holidaysTab.holidayForm}
                onCreate={page.holidaysTab.onCreate}
                onHolidayFormChange={page.holidaysTab.setHolidayForm}
              />
            )}
            {page.activeTab === "roles" && (
              <AdminConfigRolesTab
                onCreate={page.rolesTab.onCreate}
                onRoleScopeFormChange={page.rolesTab.setRoleScopeForm}
                principalSuggestions={page.rolesTab.principalSuggestions}
                roleOptions={page.rolesTab.roleOptions}
                roleScopeForm={page.rolesTab.roleScopeForm}
                roleScopes={page.rolesTab.roleScopes}
              />
            )}
            {page.activeTab === "access" && (
              <AdminConfigAccessTab
                accessReviewDrafts={page.accessTab.accessReviewDrafts}
                activeAgreementCount={page.accessTab.activeAgreementCount}
                agreementForm={page.accessTab.agreementForm}
                assignmentPrincipalSuggestions={
                  page.accessTab.assignmentPrincipalSuggestions
                }
                pendingAccessRequests={page.accessTab.pendingAccessRequests}
                reviewedAccessRequestCount={
                  page.accessTab.reviewedAccessRequestCount
                }
                roleAssignmentForm={page.accessTab.roleAssignmentForm}
                roleAssignments={page.accessTab.roleAssignments}
                roleOptions={page.accessTab.roleOptions}
                onAccessReviewDraftChange={
                  page.accessTab.onAccessReviewDraftChange
                }
                onAgreementFormChange={page.accessTab.setAgreementForm}
                onCreateAgreement={page.accessTab.onCreateAgreement}
                onCreateRoleAssignment={page.accessTab.onCreateRoleAssignment}
                onDeactivateRoleAssignment={
                  page.accessTab.onDeactivateRoleAssignment
                }
                onReviewAccessRequest={page.accessTab.onReviewAccessRequest}
                onRoleAssignmentFormChange={
                  page.accessTab.setRoleAssignmentForm
                }
              />
            )}
            {page.activeTab === "notifications" && (
              <AdminConfigNotificationsTab
                notificationChannels={
                  page.notificationsTab.notificationChannels
                }
                notificationEvents={page.notificationsTab.notificationEvents}
                notificationForm={page.notificationsTab.notificationForm}
                notificationRules={page.notificationsTab.notificationRules}
                notificationTriggers={
                  page.notificationsTab.notificationTriggers
                }
                onCreate={page.notificationsTab.onCreate}
                onNotificationFormChange={
                  page.notificationsTab.setNotificationForm
                }
              />
            )}
            {page.activeTab === "approvalPolicies" && (
              <AdminConfigApprovalPoliciesTab
                approvalPolicies={page.approvalPoliciesTab.approvalPolicies}
                approvalPolicyForm={page.approvalPoliciesTab.approvalPolicyForm}
                onApprovalPolicyFormChange={
                  page.approvalPoliciesTab.setApprovalPolicyForm
                }
                onCreate={page.approvalPoliciesTab.onCreate}
              />
            )}
            {page.activeTab === "sla" && (
              <AdminConfigSlaTab
                onCreate={page.slaTab.onCreate}
                onSlaFormChange={page.slaTab.setSlaForm}
                slaForm={page.slaTab.slaForm}
                slaProfiles={page.slaTab.slaProfiles}
              />
            )}
            {page.activeTab === "ops" && (
              <AdminConfigOperationsTab
                exportJobs={page.operationsTab.exportJobs}
                onArchiveExportJob={page.operationsTab.onArchiveExportJob}
                onRunApprovalAutomation={
                  page.operationsTab.onRunApprovalAutomation
                }
                onRunBackgroundAutomation={
                  page.operationsTab.onRunBackgroundAutomation
                }
                onRunSlaScan={page.operationsTab.onRunSlaScan}
              />
            )}
          </>
        </div>
      </div>
    </div>
  );
}
