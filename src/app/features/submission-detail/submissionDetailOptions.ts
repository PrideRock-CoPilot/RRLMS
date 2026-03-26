/**
 * Breadcrumbs: src > app > features > submission-detail > submission detail options
 * Purpose: Keep submission-detail action option catalogs separate from shared form-state and type definitions.
 * Public contract: Exports submission and approval action options used by the submission detail page.
 */

import type { SubmissionActionOption } from "./submissionDetailModels";

// Section: submission action option catalogs

export const SUBMISSION_ACTION_OPTIONS: SubmissionActionOption[] = [
  {
    value: "EXTENSION_REQUESTED",
    label: "Request Extension",
    description: "Record an extension request and optionally move the due date.",
    requiresEffectiveDate: true,
    effectiveDateLabel: "New Due Date",
  },
  {
    value: "EXTENSION_APPROVED",
    label: "Approve Extension",
    description: "Approve an extension and apply the new due date.",
    requiresEffectiveDate: true,
    effectiveDateLabel: "New Due Date",
  },
  {
    value: "SUBMITTED_TO_STATE",
    label: "Submit to State",
    description: "Record the external filing date once the internally approved package is submitted.",
    requiresEffectiveDate: true,
    effectiveDateLabel: "Submission Date",
  },
  {
    value: "RETURNED_BY_STATE",
    label: "Returned by State",
    description: "Reopen the same submission when the regulator returns it for correction or rework.",
    requiresEffectiveDate: true,
    effectiveDateLabel: "Return Date",
  },
  {
    value: "ACCEPTED_BY_STATE",
    label: "Accepted by State",
    description: "Mark the submission as fully accepted and complete after external review.",
    requiresEffectiveDate: true,
    effectiveDateLabel: "Acceptance Date",
  },
  {
    value: "RESUBMISSION_CREATED",
    label: "Create Resubmission",
    description: "Create a new resubmission record from the current submission.",
  },
  {
    value: "SANCTION_RECORDED",
    label: "Record Sanction",
    description: "Capture a sanction or remediation event on the submission.",
  },
  {
    value: "CLOSE",
    label: "Close Submission",
    description: "Close the submission and stop further workflow progression.",
  },
];

export const APPROVAL_ACTION_OPTIONS = [
  { value: "APPROVE", label: "Approve", description: "Record the assignment as approved and continue runtime resolution." },
  { value: "DENY", label: "Deny", description: "Stop the approval group with a denial decision." },
  { value: "REQUEST_CLARIFICATION", label: "Request Clarification", description: "Pause the approval group and request clarification back to the team." },
  { value: "NOTE_ISSUE", label: "Note Issue", description: "Capture an issue without resolving the assignment." },
  { value: "RETURN_FOR_REWORK", label: "Return For Rework", description: "Stop the approval group and return the submission for rework." },
  { value: "REASSIGN", label: "Reassign", description: "Move the current assignment to a different reviewer set." },
  { value: "DELEGATE", label: "Delegate", description: "Delegate the assignment to configured or explicit delegates." },
  { value: "ESCALATE", label: "Escalate", description: "Escalate the assignment to the escalation target set." },
] as const;
