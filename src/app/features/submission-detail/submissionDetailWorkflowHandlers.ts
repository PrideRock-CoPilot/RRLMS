/**
 * Breadcrumbs: src > app > features > submission-detail > submission detail workflow handlers
 * Purpose: Encapsulate submission-detail approval and filing mutations outside the page hook.
 * Public contract: Exports workflow handler factories used by the submission detail page handler facade.
 */

import type { Dispatch, FormEvent, SetStateAction } from "react";

import {
  addSubmissionAttestation,
  addSubmissionCorrectiveAction,
  addSubmissionEvidence,
  addSubmissionExternalEvent,
  applySubmissionApprovalAction,
  applySubmissionAction,
  delegateSubmissionApproval,
  escalateSubmissionApproval,
  remindSubmissionApproval,
  updateSubmissionAttestation,
  updateSubmissionCorrectiveAction,
} from "../../lib/rrlmsApi";
import { parseApprovalTargetsText } from "../../lib/approvalTargets";
import type {
  SubmissionApprovalAssignment,
  SubmissionDetailData,
} from "../../lib/rrlmsModels";
import {
  type ApprovalFormData,
  type SubmissionAttestationDecisionFormState,
  type SubmissionAttestationFormState,
  type SubmissionActionFormState,
  type SubmissionCorrectiveActionFormState,
  type SubmissionEvidenceFormState,
  type SubmissionExternalEventFormState,
} from "./submissionDetailModels";
import {
  createDefaultApprovalFormData,
  createDefaultSubmissionAttestationDecisionForm,
  createDefaultSubmissionAttestationForm,
  createDefaultSubmissionCorrectiveActionForm,
  createDefaultSubmissionEvidenceForm,
  createDefaultSubmissionExternalEventForm,
} from "./submissionDetailDefaults";

type SubmissionActionChoice = {
  label: string;
};

type WorkflowDeps = {
  approvalFormData: ApprovalFormData;
  attestationDecisionForm: SubmissionAttestationDecisionFormState;
  attestationFormData: SubmissionAttestationFormState;
  correctiveActionFormData: SubmissionCorrectiveActionFormState;
  detail: SubmissionDetailData | null;
  evidenceFormData: SubmissionEvidenceFormState;
  externalEventFormData: SubmissionExternalEventFormState;
  selectedApprovalAction: SubmissionActionChoice;
  selectedApprovalAssignment: SubmissionApprovalAssignment | null;
  selectedSubmissionAction: SubmissionActionChoice;
  setApprovalFormData: Dispatch<SetStateAction<ApprovalFormData>>;
  setAttestationDecisionForm: Dispatch<
    SetStateAction<SubmissionAttestationDecisionFormState>
  >;
  setAttestationFormData: Dispatch<SetStateAction<SubmissionAttestationFormState>>;
  setCorrectiveActionFormData: Dispatch<
    SetStateAction<SubmissionCorrectiveActionFormState>
  >;
  setDetail: Dispatch<SetStateAction<SubmissionDetailData | null>>;
  setEvidenceFormData: Dispatch<SetStateAction<SubmissionEvidenceFormState>>;
  setErrorMessage: Dispatch<SetStateAction<string>>;
  setExternalEventFormData: Dispatch<
    SetStateAction<SubmissionExternalEventFormState>
  >;
  setNotice: Dispatch<SetStateAction<string>>;
  setSelectedApprovalAssignment: Dispatch<
    SetStateAction<SubmissionApprovalAssignment | null>
  >;
  setShowApprovalModal: Dispatch<SetStateAction<boolean>>;
  setSubmissionActionForm: Dispatch<SetStateAction<SubmissionActionFormState>>;
  submissionActionForm: SubmissionActionFormState;
};

// Section: workflow handler factory

export function createSubmissionDetailWorkflowHandlers({
  approvalFormData,
  attestationDecisionForm,
  attestationFormData,
  correctiveActionFormData,
  detail,
  evidenceFormData,
  externalEventFormData,
  selectedApprovalAction,
  selectedApprovalAssignment,
  selectedSubmissionAction,
  setApprovalFormData,
  setAttestationDecisionForm,
  setAttestationFormData,
  setCorrectiveActionFormData,
  setDetail,
  setEvidenceFormData,
  setErrorMessage,
  setExternalEventFormData,
  setNotice,
  setSelectedApprovalAssignment,
  setShowApprovalModal,
  setSubmissionActionForm,
  submissionActionForm,
}: WorkflowDeps) {
  async function handleApprovalAction(event: FormEvent) {
    event.preventDefault();
    if (!detail || !selectedApprovalAssignment) {
      return;
    }
    const targets = parseApprovalTargetsText(approvalFormData.target_rows);
    try {
      if (approvalFormData.action === "DELEGATE") {
        setDetail(
          await delegateSubmissionApproval(
            detail.submission.id,
            selectedApprovalAssignment.id,
            {
              targets,
              override_reason: approvalFormData.override_reason.trim(),
            },
          ),
        );
      } else if (approvalFormData.action === "ESCALATE") {
        setDetail(
          await escalateSubmissionApproval(
            detail.submission.id,
            selectedApprovalAssignment.id,
            {
              targets,
              override_reason: approvalFormData.override_reason.trim(),
            },
          ),
        );
      } else {
        setDetail(
          await applySubmissionApprovalAction(
            detail.submission.id,
            selectedApprovalAssignment.id,
            {
              action: approvalFormData.action,
              comments: approvalFormData.comments,
              override_reason: approvalFormData.override_reason.trim(),
              metadata:
                approvalFormData.action === "REASSIGN" ? { targets } : {},
            },
          ),
        );
      }
      setNotice(`${selectedApprovalAction.label} completed successfully.`);
      setShowApprovalModal(false);
      setSelectedApprovalAssignment(null);
      setApprovalFormData(createDefaultApprovalFormData());
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to submit approval action.",
      );
    }
  }

  async function handleRemindApproval(assignmentId: string) {
    if (!detail) {
      return;
    }
    try {
      setDetail(await remindSubmissionApproval(detail.submission.id, assignmentId));
      setNotice("Approval reminder sent successfully.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to send approval reminder.",
      );
    }
  }

  async function handleSubmissionAction(event: FormEvent) {
    event.preventDefault();
    if (!detail) {
      return;
    }
    const metadata =
      submissionActionForm.effective_date &&
      ["EXTENSION_REQUESTED", "EXTENSION_APPROVED"].includes(
        submissionActionForm.action,
      )
        ? { new_due_to_state: submissionActionForm.effective_date }
        : {};
    try {
      setDetail(
        await applySubmissionAction(detail.submission.id, {
          action: submissionActionForm.action,
          effective_date: submissionActionForm.effective_date || null,
          reason: submissionActionForm.reason,
          comments: submissionActionForm.comments,
          metadata,
        }),
      );
      setNotice(`${selectedSubmissionAction.label} completed successfully.`);
      setSubmissionActionForm((current) => ({
        ...current,
        effective_date: "",
        reason: "",
        comments: "",
      }));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to apply submission action.",
      );
    }
  }

  async function handleAddAttestation(event: FormEvent) {
    event.preventDefault();
    if (!detail) {
      return;
    }
    try {
      setDetail(
        await addSubmissionAttestation(detail.submission.id, {
          ...attestationFormData,
          due_at: attestationFormData.due_at || null,
        }),
      );
      setNotice("Attestation request recorded successfully.");
      setAttestationFormData(createDefaultSubmissionAttestationForm());
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to create attestation request.",
      );
    }
  }

  async function handleUpdateAttestation(event: FormEvent) {
    event.preventDefault();
    if (!detail || !attestationDecisionForm.attestation_id) {
      return;
    }
    try {
      setDetail(
        await updateSubmissionAttestation(
          detail.submission.id,
          attestationDecisionForm.attestation_id,
          {
            status: attestationDecisionForm.status,
            comments: attestationDecisionForm.comments,
            bypass_reason: attestationDecisionForm.bypass_reason,
          },
        ),
      );
      setNotice("Attestation status updated successfully.");
      setAttestationDecisionForm(createDefaultSubmissionAttestationDecisionForm());
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to update attestation status.",
      );
    }
  }

  async function handleAddExternalEvent(event: FormEvent) {
    event.preventDefault();
    if (!detail) {
      return;
    }
    try {
      setDetail(await addSubmissionExternalEvent(detail.submission.id, externalEventFormData));
      setNotice("External regulator event recorded successfully.");
      setExternalEventFormData(createDefaultSubmissionExternalEventForm());
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to record external event.",
      );
    }
  }

  async function handleAddEvidence(event: FormEvent) {
    event.preventDefault();
    if (!detail) {
      return;
    }
    try {
      setDetail(
        await addSubmissionEvidence(detail.submission.id, {
          ...evidenceFormData,
          external_event_id: evidenceFormData.external_event_id || null,
          retention_until: evidenceFormData.retention_until || null,
        }),
      );
      setNotice("Evidence link recorded successfully.");
      setEvidenceFormData(createDefaultSubmissionEvidenceForm());
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to record evidence link.",
      );
    }
  }

  async function handleAddCorrectiveAction(event: FormEvent) {
    event.preventDefault();
    if (!detail) {
      return;
    }
    try {
      setDetail(
        await addSubmissionCorrectiveAction(detail.submission.id, {
          ...correctiveActionFormData,
          external_event_id: correctiveActionFormData.external_event_id || null,
          resubmission_due_date:
            correctiveActionFormData.resubmission_due_date || null,
        }),
      );
      setNotice("Corrective action recorded successfully.");
      setCorrectiveActionFormData(createDefaultSubmissionCorrectiveActionForm());
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to record corrective action.",
      );
    }
  }

  async function handleCloseCorrectiveAction(correctiveActionId: string) {
    if (!detail) {
      return;
    }
    try {
      setDetail(
        await updateSubmissionCorrectiveAction(
          detail.submission.id,
          correctiveActionId,
          {
            closed_at: new Date().toISOString(),
            resolution_summary:
              "Closed from the filing governance panel after operator review.",
          },
        ),
      );
      setNotice("Corrective action closed successfully.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to close corrective action.",
      );
    }
  }

  return {
    handleApprovalAction,
    handleAddAttestation,
    handleAddCorrectiveAction,
    handleAddEvidence,
    handleAddExternalEvent,
    handleCloseCorrectiveAction,
    handleRemindApproval,
    handleSubmissionAction,
    handleUpdateAttestation,
  };
}
