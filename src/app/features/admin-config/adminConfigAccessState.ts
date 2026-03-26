/**
 * Breadcrumbs: src > app > features > admin-config > adminConfigAccessState
 * Purpose: Build the access-tab controller object so access-specific mutations and drafts stay out of the route hook body.
 * Public contract: Exports the access-tab state builder used by the AdminConfig route hook.
 */
import {
  type AccessRequestReviewResult,
  createRoleAssignment,
  createUserAgreement,
  deactivateRoleAssignment,
  reviewAccessRequest,
} from "../../lib/rrlmsApi";
import type {
  AccessRequestRecord,
  RoleAssignmentRecord,
} from "../../lib/rrlmsModels";
import {
  createRoleAssignmentFormState,
  type AccessReviewDraft,
  type AgreementFormState,
  type RoleAssignmentFormState,
} from "./adminConfigModels";

type MutationRunner = (
  action: () => Promise<unknown>,
  successMessage: string,
  failureMessage: string,
  onSuccess?: (result: unknown) => void,
  options?: { reloadAfterSuccess?: boolean; preserveContent?: boolean },
) => Promise<unknown>;

// Section: access-tab state builder

export function buildAccessTabState(args: {
  accessReviewDrafts: Record<string, AccessReviewDraft>;
  activeAgreementCount: number;
  agreementForm: AgreementFormState;
  assignmentPrincipalSuggestions: string[];
  pendingAccessRequests: AccessRequestRecord[];
  reviewedAccessRequestCount: number;
  roleAssignmentForm: RoleAssignmentFormState;
  roleAssignments: RoleAssignmentRecord[];
  roleOptions: string[];
  onAccessRequestReviewed: (result: AccessRequestReviewResult) => void;
  setAccessReviewDrafts: (value: Record<string, AccessReviewDraft>) => void;
  setAgreementForm: (form: AgreementFormState) => void;
  setRoleAssignmentForm: (form: RoleAssignmentFormState) => void;
  runMutation: MutationRunner;
}) {
  return {
    accessReviewDrafts: args.accessReviewDrafts,
    activeAgreementCount: args.activeAgreementCount,
    agreementForm: args.agreementForm,
    assignmentPrincipalSuggestions: args.assignmentPrincipalSuggestions,
    pendingAccessRequests: args.pendingAccessRequests,
    reviewedAccessRequestCount: args.reviewedAccessRequestCount,
    roleAssignmentForm: args.roleAssignmentForm,
    roleAssignments: args.roleAssignments,
    roleOptions: args.roleOptions,
    setAgreementForm: args.setAgreementForm,
    setRoleAssignmentForm: args.setRoleAssignmentForm,
    onAccessReviewDraftChange: (requestId: string, draft: AccessReviewDraft) =>
      args.setAccessReviewDrafts({
        ...args.accessReviewDrafts,
        [requestId]: draft,
      }),
    onCreateAgreement: () =>
      args.runMutation(
        () =>
          createUserAgreement({
            agreement_type: args.agreementForm.agreement_type,
            title: args.agreementForm.title,
            content: args.agreementForm.content,
            version: args.agreementForm.version,
            effective_from: args.agreementForm.effective_from,
            effective_until: args.agreementForm.effective_until || null,
            requires_acceptance: args.agreementForm.requires_acceptance,
          }),
        "User agreement created successfully.",
        "Unable to create user agreement.",
      ),
    onCreateRoleAssignment: () =>
      args.runMutation(
        () =>
          createRoleAssignment({
            assignment_type: args.roleAssignmentForm.assignment_type,
            principal_identifier: args.roleAssignmentForm.principal_identifier,
            role_name: args.roleAssignmentForm.role_name,
            effective_from: args.roleAssignmentForm.effective_from,
            effective_until: args.roleAssignmentForm.effective_until || null,
            reason: args.roleAssignmentForm.reason,
          }),
        "Role assignment created successfully.",
        "Unable to create role assignment.",
        () => args.setRoleAssignmentForm(createRoleAssignmentFormState()),
      ),
    onDeactivateRoleAssignment: (assignmentId: string) =>
      args.runMutation(
        () => deactivateRoleAssignment(assignmentId),
        "Role assignment revoked successfully.",
        "Unable to revoke role assignment.",
      ),
    onReviewAccessRequest: (
      requestId: string,
      decision: "APPROVED" | "DENIED",
    ) =>
      args.runMutation(
        () =>
          reviewAccessRequest(requestId, {
            request_status: decision,
            approved_role:
              decision === "APPROVED"
                ? (args.accessReviewDrafts[requestId]?.approvedRole ??
                  "ANALYST")
                : null,
            reviewer_comments:
              args.accessReviewDrafts[requestId]?.reviewerComments ?? "",
          }),
        `Access request ${
          decision === "APPROVED" ? "approved" : "denied"
        } successfully.`,
        "Unable to review access request.",
        (result) => {
          args.onAccessRequestReviewed(result as AccessRequestReviewResult);
          const nextDrafts = { ...args.accessReviewDrafts };
          delete nextDrafts[requestId];
          args.setAccessReviewDrafts(nextDrafts);
        },
        { reloadAfterSuccess: false },
      ),
  };
}
