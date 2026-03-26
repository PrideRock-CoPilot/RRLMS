/**
 * Breadcrumbs: src > app > features > submission-detail > submission detail page handlers
 * Purpose: Compose smaller submission-detail mutation helpers into one page-facing handler surface.
 * Public contract: Exports the combined handler factory used by the submission detail page hook.
 */

import type { Dispatch, SetStateAction } from "react";

import type {
  SubmissionApprovalAssignment,
  SubmissionDetailData,
  SubmissionTask,
} from "../../lib/rrlmsModels";
import {
  type ApprovalFormData,
  type ArtifactFormData,
  type SubmissionAttestationDecisionFormState,
  type SubmissionAttestationFormState,
  type SubmissionActionFormState,
  type SubmissionCorrectiveActionFormState,
  type SubmissionEvidenceFormState,
  type SubmissionExternalEventFormState,
  type TaskFormData,
} from "./submissionDetailModels";
import { createSubmissionDetailWorkItemHandlers } from "./submissionDetailWorkItemHandlers";
import { createSubmissionDetailWorkflowHandlers } from "./submissionDetailWorkflowHandlers";

type SubmissionActionChoice = {
  label: string;
};

type HandlerDeps = {
  approvalFormData: ApprovalFormData;
  artifactFormData: ArtifactFormData;
  attestationDecisionForm: SubmissionAttestationDecisionFormState;
  attestationFormData: SubmissionAttestationFormState;
  correctiveActionFormData: SubmissionCorrectiveActionFormState;
  detail: SubmissionDetailData | null;
  evidenceFormData: SubmissionEvidenceFormState;
  externalEventFormData: SubmissionExternalEventFormState;
  newComment: string;
  selectedApprovalAction: SubmissionActionChoice;
  selectedApprovalAssignment: SubmissionApprovalAssignment | null;
  selectedSubmissionAction: SubmissionActionChoice;
  getPendingTaskStatusById: () => Record<string, SubmissionTask["status"]>;
  enqueueTaskMutation: <T>(operation: () => Promise<T>) => Promise<T>;
  setApprovalFormData: Dispatch<SetStateAction<ApprovalFormData>>;
  setArtifactFormData: Dispatch<SetStateAction<ArtifactFormData>>;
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
  setNewComment: Dispatch<SetStateAction<string>>;
  setNotice: Dispatch<SetStateAction<string>>;
  setPendingTaskStatusById: Dispatch<
    SetStateAction<Record<string, SubmissionTask["status"]>>
  >;
  setSelectedApprovalAssignment: Dispatch<
    SetStateAction<SubmissionApprovalAssignment | null>
  >;
  setShowApprovalModal: Dispatch<SetStateAction<boolean>>;
  setShowArtifactModal: Dispatch<SetStateAction<boolean>>;
  setShowTaskModal: Dispatch<SetStateAction<boolean>>;
  setSubmissionActionForm: Dispatch<SetStateAction<SubmissionActionFormState>>;
  setTaskFormData: Dispatch<SetStateAction<TaskFormData>>;
  submissionActionForm: SubmissionActionFormState;
  taskFormData: TaskFormData;
};

// Section: submission detail handler composition

export function createSubmissionDetailPageHandlers({
  approvalFormData,
  artifactFormData,
  attestationDecisionForm,
  attestationFormData,
  correctiveActionFormData,
  detail,
  newComment,
  evidenceFormData,
  externalEventFormData,
  selectedApprovalAction,
  selectedApprovalAssignment,
  selectedSubmissionAction,
  getPendingTaskStatusById,
  enqueueTaskMutation,
  setApprovalFormData,
  setArtifactFormData,
  setAttestationDecisionForm,
  setAttestationFormData,
  setCorrectiveActionFormData,
  setDetail,
  setEvidenceFormData,
  setErrorMessage,
  setExternalEventFormData,
  setNewComment,
  setNotice,
  setPendingTaskStatusById,
  setSelectedApprovalAssignment,
  setShowApprovalModal,
  setShowArtifactModal,
  setShowTaskModal,
  setSubmissionActionForm,
  setTaskFormData,
  submissionActionForm,
  taskFormData,
}: HandlerDeps) {
  const workItemHandlers = createSubmissionDetailWorkItemHandlers({
    artifactFormData,
    detail,
    enqueueTaskMutation,
    getPendingTaskStatusById,
    newComment,
    setArtifactFormData,
    setDetail,
    setErrorMessage,
    setNewComment,
    setNotice,
    setPendingTaskStatusById,
    setShowArtifactModal,
    setShowTaskModal,
    setTaskFormData,
    taskFormData,
  });
  const workflowHandlers = createSubmissionDetailWorkflowHandlers({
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
  });

  return {
    ...workItemHandlers,
    ...workflowHandlers,
  };
}
