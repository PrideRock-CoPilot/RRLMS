/**
 * Breadcrumbs: src > app > features > submission-detail > use submission detail page
 * Purpose: Own submission-detail route state, derived view data, and page actions.
 * Public contract: Exports the submission-detail page hook used by the route entry component.
 */
import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router";

import {
  type RequestFormConfig,
  type SubmissionApprovalAssignment,
} from "../../lib/rrlmsModels";
import { fetchRequestFormConfig } from "../../lib/rrlmsApi";
import { useTrackedCachedResource } from "../../lib/useTrackedCachedResource";
import {
  type ApprovalFormData,
  type ArtifactFormData,
  type SubmissionAttestationDecisionFormState,
  type SubmissionAttestationFormState,
  type SubmissionActionFormState,
  type SubmissionCorrectiveActionFormState,
  type SubmissionDetailTab,
  type SubmissionEvidenceFormState,
  type SubmissionExternalEventFormState,
  type TaskFormData,
} from "./submissionDetailModels";
import {
  createDefaultApprovalFormData,
  createDefaultArtifactFormData,
  createDefaultSubmissionAttestationDecisionForm,
  createDefaultSubmissionAttestationForm,
  createDefaultSubmissionActionForm,
  createDefaultSubmissionCorrectiveActionForm,
  createDefaultSubmissionEvidenceForm,
  createDefaultSubmissionExternalEventForm,
  createDefaultTaskFormData,
  createTaskFormForSubmission,
} from "./submissionDetailDefaults";
import {
  getSubmissionDetailDerived,
  getSubmissionTaskAssignees,
} from "./submissionDetailDerived";
import { APPROVAL_ACTION_OPTIONS, SUBMISSION_ACTION_OPTIONS } from "./submissionDetailOptions";
import { createSubmissionDetailPageHandlers } from "./submissionDetailPageHandlers";
import { useSubmissionDetailTaskMutationState } from "./submissionDetailTaskMutationState";
import { useSubmissionDetailData } from "./useSubmissionDetailData";


// Section: submission-detail page hook

export function useSubmissionDetailPage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { detail, setDetail, isLoading, isRefreshing, errorMessage, setErrorMessage } =
    useSubmissionDetailData(id);
  const [notice, setNotice] = useState("");
  const requestedTab = searchParams.get("tab");
  const [activeTab, setActiveTabState] = useState<SubmissionDetailTab>("overview");
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showArtifactModal, setShowArtifactModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedApprovalAssignment, setSelectedApprovalAssignment] = useState<SubmissionApprovalAssignment | null>(null);
  const [newComment, setNewComment] = useState("");
  const [taskFormData, setTaskFormData] = useState<TaskFormData>(createDefaultTaskFormData());
  const [artifactFormData, setArtifactFormData] = useState<ArtifactFormData>(createDefaultArtifactFormData());
  const [approvalFormData, setApprovalFormData] = useState<ApprovalFormData>(createDefaultApprovalFormData());
  const [submissionActionForm, setSubmissionActionForm] = useState<SubmissionActionFormState>(createDefaultSubmissionActionForm());
  const [attestationFormData, setAttestationFormData] = useState<SubmissionAttestationFormState>(createDefaultSubmissionAttestationForm());
  const [attestationDecisionForm, setAttestationDecisionForm] = useState<SubmissionAttestationDecisionFormState>(createDefaultSubmissionAttestationDecisionForm());
  const [externalEventFormData, setExternalEventFormData] = useState<SubmissionExternalEventFormState>(createDefaultSubmissionExternalEventForm());
  const [evidenceFormData, setEvidenceFormData] = useState<SubmissionEvidenceFormState>(createDefaultSubmissionEvidenceForm());
  const [correctiveActionFormData, setCorrectiveActionFormData] = useState<SubmissionCorrectiveActionFormState>(createDefaultSubmissionCorrectiveActionForm());
  const requestConfigResource = useTrackedCachedResource<RequestFormConfig>({
    cacheKey: "submission:governance:form-config",
    scenario: "submission",
    label: "Loading filing governance options...",
    load: fetchRequestFormConfig,
  });
  const {
    pendingTaskStatusById,
    setPendingTaskStatusById,
    getPendingTaskStatusById,
    enqueueTaskMutation,
  } = useSubmissionDetailTaskMutationState(id);

  useEffect(() => {
    if (!detail) {
      return;
    }
    setTaskFormData((current) =>
      current.task_name || current.description || current.assignee
        ? current
        : createTaskFormForSubmission(detail.submission.assigned_analyst, detail.submission.due_to_plan),
    );
  }, [detail]);

  useEffect(() => {
    if (
      requestedTab === "overview" ||
      requestedTab === "workflow" ||
      requestedTab === "work-items" ||
      requestedTab === "filing" ||
      requestedTab === "activity"
    ) {
      setActiveTabState(requestedTab);
    }
  }, [requestedTab]);

  function setActiveTab(nextTab: SubmissionDetailTab) {
    setActiveTabState(nextTab);
    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.set("tab", nextTab);
    setSearchParams(nextSearchParams, { replace: true });
  }

  const taskAssignees = useMemo(() => {
    if (!detail) {
      return [];
    }
    return getSubmissionTaskAssignees(detail);
  }, [detail]);

  const selectedSubmissionAction = useMemo(
    () =>
      SUBMISSION_ACTION_OPTIONS.find((option) => option.value === submissionActionForm.action) ??
      SUBMISSION_ACTION_OPTIONS[0],
    [submissionActionForm.action],
  );
  const selectedApprovalAction = useMemo(
    () =>
      APPROVAL_ACTION_OPTIONS.find(
        (option) => option.value === approvalFormData.action,
      ) ?? APPROVAL_ACTION_OPTIONS[0],
    [approvalFormData.action],
  );

  const derived = useMemo(() => {
    if (!detail) {
      return null;
    }
    return getSubmissionDetailDerived(detail);
  }, [detail]);
  const handlers = createSubmissionDetailPageHandlers({
    approvalFormData,
    artifactFormData,
    attestationDecisionForm,
    attestationFormData,
    correctiveActionFormData,
    detail,
    enqueueTaskMutation,
    evidenceFormData,
    externalEventFormData,
    newComment,
    selectedApprovalAction,
    selectedApprovalAssignment,
    selectedSubmissionAction,
    getPendingTaskStatusById,
    setPendingTaskStatusById,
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
    setSelectedApprovalAssignment,
    setShowApprovalModal,
    setShowArtifactModal,
    setShowTaskModal,
    setSubmissionActionForm,
    setTaskFormData,
    submissionActionForm,
    taskFormData,
  });

  return {
    id,
    detail,
    isLoading,
    isRefreshing,
    errorMessage,
    notice,
    activeTab,
    showTaskModal,
    showArtifactModal,
    showApprovalModal,
    selectedApprovalAssignment,
    newComment,
    taskFormData,
    artifactFormData,
    approvalFormData,
    submissionActionForm,
    attestationFormData,
    attestationDecisionForm,
    externalEventFormData,
    evidenceFormData,
    correctiveActionFormData,
    requestFormConfig: requestConfigResource.data ?? null,
    taskAssignees,
    selectedSubmissionAction,
    selectedApprovalAction,
    derived,
    pendingTaskStatusById,
    setActiveTab,
    setErrorMessage,
    setNewComment,
    setShowTaskModal,
    setShowArtifactModal,
    setShowApprovalModal,
    setSelectedApprovalAssignment,
    setTaskFormData,
    setArtifactFormData,
    setApprovalFormData,
    setSubmissionActionForm,
    setAttestationFormData,
    setAttestationDecisionForm,
    setExternalEventFormData,
    setEvidenceFormData,
    setCorrectiveActionFormData,
    ...handlers,
  };
}
