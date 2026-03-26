/**
 * Breadcrumbs: src > app > features > admin-config > AdminConfigAccessTab
 * Purpose: Compose the access-control, request-review, and agreement panels outside the AdminConfig route file.
 * Public contract: Exports the access tab used by the AdminConfig page.
 */
import { Trash2 } from "lucide-react";

import type {
  AccessRequestRecord,
  RoleAssignmentRecord,
} from "../../lib/rrlmsModels";
import type {
  AccessReviewDraft,
  AgreementFormState,
  RoleAssignmentFormState,
} from "./adminConfigModels";
import { ASSIGNMENT_TYPES } from "../../lib/domain";
import { AdminConfigAccessRequestsPanel } from "./AdminConfigAccessRequestsPanel";
import { AdminConfigUserAgreementsPanel } from "./AdminConfigUserAgreementsPanel";

type AdminConfigAccessTabProps = {
  accessReviewDrafts: Record<string, AccessReviewDraft>;
  activeAgreementCount: number;
  assignmentPrincipalSuggestions: string[];
  reviewedAccessRequestCount: number;
  pendingAccessRequests: AccessRequestRecord[];
  roleAssignmentForm: RoleAssignmentFormState;
  roleAssignments: RoleAssignmentRecord[];
  roleOptions: string[];
  agreementForm: AgreementFormState;
  onAccessReviewDraftChange: (
    requestId: string,
    draft: AccessReviewDraft,
  ) => void;
  onAgreementFormChange: (form: AgreementFormState) => void;
  onCreateAgreement: () => Promise<void> | void;
  onCreateRoleAssignment: () => Promise<void> | void;
  onDeactivateRoleAssignment: (assignmentId: string) => Promise<void> | void;
  onReviewAccessRequest: (
    requestId: string,
    decision: "APPROVED" | "DENIED",
  ) => Promise<void> | void;
  onRoleAssignmentFormChange: (form: RoleAssignmentFormState) => void;
};

// Section: access tab composition

export function AdminConfigAccessTab({
  accessReviewDrafts,
  activeAgreementCount,
  agreementForm,
  assignmentPrincipalSuggestions,
  pendingAccessRequests,
  reviewedAccessRequestCount,
  roleAssignmentForm,
  roleAssignments,
  roleOptions,
  onAccessReviewDraftChange,
  onAgreementFormChange,
  onCreateAgreement,
  onCreateRoleAssignment,
  onDeactivateRoleAssignment,
  onReviewAccessRequest,
  onRoleAssignmentFormChange,
}: AdminConfigAccessTabProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[color:var(--brand-border)] bg-[color:var(--brand-surface)] p-4 text-sm text-gray-700">
        Create users and groups in Databricks or Microsoft Entra ID first. Use
        role scopes for normal production access. Use this tab for exception role
        assignments, access-request review, and user agreements.
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h3 className="font-semibold text-gray-800">Create Exception Role Assignment</h3>
        <p className="mt-2 text-sm text-gray-600">
          Use this when one person or group needs access that should not be managed
          through the shared scoped-role model.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <select
            value={roleAssignmentForm.assignment_type}
            onChange={(event) =>
              onRoleAssignmentFormChange({
                ...roleAssignmentForm,
                assignment_type: event.target.value,
                principal_identifier: "",
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            title="Assignment type"
            aria-label="Assignment type"
          >
            {ASSIGNMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t.charAt(0) + t.slice(1).toLowerCase()}
              </option>
            ))}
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
              onRoleAssignmentFormChange({
                ...roleAssignmentForm,
                principal_identifier: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
          <datalist id="admin-assignment-principal-suggestions">
            {assignmentPrincipalSuggestions.map((suggestion) => (
              <option key={suggestion} value={suggestion.split(" - ")[0]} />
            ))}
          </datalist>
          <select
            value={roleAssignmentForm.role_name}
            onChange={(event) =>
              onRoleAssignmentFormChange({
                ...roleAssignmentForm,
                role_name: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            title="Assignment role"
            aria-label="Assignment role"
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
              onRoleAssignmentFormChange({
                ...roleAssignmentForm,
                effective_from: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            title="Assignment start date"
          />
          <input
            type="date"
            value={roleAssignmentForm.effective_until}
            onChange={(event) =>
              onRoleAssignmentFormChange({
                ...roleAssignmentForm,
                effective_until: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            title="Assignment end date"
          />
          <textarea
            value={roleAssignmentForm.reason}
            onChange={(event) =>
              onRoleAssignmentFormChange({
                ...roleAssignmentForm,
                reason: event.target.value,
              })
            }
            rows={3}
            placeholder="Why this user or group needs access."
            className="md:col-span-2 rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>
        <button
          onClick={() => void onCreateRoleAssignment()}
          className="mt-4 rounded bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
        >
          Create Role Assignment
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Principal
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Type
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Role
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Dates
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {roleAssignments.map((assignment) => (
              <tr key={assignment.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-700">
                  {assignment.principalIdentifier}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {assignment.assignmentType}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {assignment.roleName}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  <div>{assignment.effectiveFrom}</div>
                  <div className="text-xs text-gray-500">
                    {assignment.effectiveUntil ?? "No end date"}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm">
                  {assignment.isActive && (
                    <button
                      onClick={() =>
                        void onDeactivateRoleAssignment(assignment.id)
                      }
                      className="flex items-center gap-1 text-red-600 hover:text-red-800"
                      title="Deactivate role assignment"
                      aria-label="Deactivate role assignment"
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
        <AdminConfigAccessRequestsPanel
          accessReviewDrafts={accessReviewDrafts}
          pendingAccessRequests={pendingAccessRequests}
          roleOptions={roleOptions}
          onDraftChange={onAccessReviewDraftChange}
          onReview={onReviewAccessRequest}
        />
        <AdminConfigUserAgreementsPanel
          activeAgreementCount={activeAgreementCount}
          agreementForm={agreementForm}
          reviewedAccessRequestCount={reviewedAccessRequestCount}
          onAgreementFormChange={onAgreementFormChange}
          onCreate={onCreateAgreement}
        />
      </div>
    </div>
  );
}
