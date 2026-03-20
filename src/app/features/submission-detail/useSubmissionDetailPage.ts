/**
 * Breadcrumbs: src > app > features > submission-detail > use submission detail page
 * Purpose: Own submission-detail route state, derived view data, and page actions.
 * Public contract: Exports the submission-detail page hook used by the route entry component.
 */
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useParams } from "react-router";

import {
  addSubmissionArtifact,
  addSubmissionComment,
  addSubmissionTask,
  applySubmissionApprovalAction,
  applySubmissionAction,
  archiveSubmissionArtifact,
  delegateSubmissionApproval,
  escalateSubmissionApproval,
  remindSubmissionApproval,
  updateSubmissionTask,
} from "../../lib/rrlmsApi";
import { parseApprovalTargetsText } from "../../lib/approvalTargets";
import { openExternalUrl } from "../../lib/download";
import {
  type SubmissionApprovalAssignment,
  type SubmissionTask,
} from "../../lib/rrlmsModels";
import {
  APPROVAL_ACTION_OPTIONS,
  SUBMISSION_ACTION_OPTIONS,
  createDefaultApprovalFormData,
  createDefaultArtifactFormData,
  createDefaultSubmissionActionForm,
  createDefaultTaskFormData,
  createTaskFormForSubmission,
  type ApprovalFormData,
  type ArtifactFormData,
  type SubmissionActionFormState,
  type SubmissionDetailTab,
  type TaskFormData,
} from "./submissionDetailModels";
import {
  getSubmissionDetailDerived,
  getSubmissionTaskAssignees,
} from "./submissionDetailDerived";
import { useSubmissionDetailData } from "./useSubmissionDetailData";


// Section: submission-detail page hook

export function useSubmissionDetailPage() {
  const { id } = useParams();
  const { detail, setDetail, isLoading, errorMessage, setErrorMessage } =
    useSubmissionDetailData(id);
  const [notice, setNotice] = useState("");
  const [activeTab, setActiveTab] = useState<SubmissionDetailTab>("overview");
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showArtifactModal, setShowArtifactModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedApprovalAssignment, setSelectedApprovalAssignment] = useState<SubmissionApprovalAssignment | null>(null);
  const [newComment, setNewComment] = useState("");
  const [taskFormData, setTaskFormData] = useState<TaskFormData>(createDefaultTaskFormData());
  const [artifactFormData, setArtifactFormData] = useState<ArtifactFormData>(createDefaultArtifactFormData());
  const [approvalFormData, setApprovalFormData] = useState<ApprovalFormData>(createDefaultApprovalFormData());
  const [submissionActionForm, setSubmissionActionForm] = useState<SubmissionActionFormState>(createDefaultSubmissionActionForm());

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

  async function handleAddTask(event: FormEvent) {
    event.preventDefault();
    if (!detail) return;
    try {
      const nextDetail = await addSubmissionTask(detail.submission.id, taskFormData);
      setDetail(nextDetail);
      setNotice("Task added successfully.");
      setShowTaskModal(false);
      setTaskFormData(createTaskFormForSubmission(detail.submission.assigned_analyst, detail.submission.due_to_plan));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to add task.");
    }
  }

  async function handleUpdateTaskStatus(taskId: string, status: SubmissionTask["status"]) {
    if (!detail) return;
    const task = detail.tasks.find((item) => item.id === taskId);
    if (!task) return;
    try {
      setDetail(
        await updateSubmissionTask(detail.submission.id, taskId, {
          status,
          assignee: task.assignee,
          due_date: task.due_date,
          description: task.description,
        }),
      );
      setNotice(`Task status updated to ${status.replaceAll("_", " ")}.`);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to update task.");
    }
  }

  async function handleAddArtifact(event: FormEvent) {
    event.preventDefault();
    if (!detail) return;
    try {
      setDetail(await addSubmissionArtifact(detail.submission.id, artifactFormData));
      setNotice("Artifact uploaded successfully.");
      setShowArtifactModal(false);
      setArtifactFormData(createDefaultArtifactFormData());
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to upload artifact.");
    }
  }

  async function handleArchiveArtifact(artifactId: string) {
    if (!detail || !window.confirm("Archive this artifact?")) return;
    try {
      setDetail(await archiveSubmissionArtifact(detail.submission.id, artifactId));
      setNotice("Artifact archived successfully.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to archive artifact.");
    }
  }

  async function handleAddComment(event: FormEvent) {
    event.preventDefault();
    if (!detail || newComment.trim() === "") return;
    try {
      setDetail(await addSubmissionComment(detail.submission.id, { content: newComment.trim() }));
      setNotice("Comment posted successfully.");
      setNewComment("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to post comment.");
    }
  }

  async function handleApprovalAction(event: FormEvent) {
    event.preventDefault();
    if (!detail || !selectedApprovalAssignment) return;
    const targets = parseApprovalTargetsText(approvalFormData.target_rows);
    try {
      if (approvalFormData.action === "DELEGATE") {
        setDetail(
          await delegateSubmissionApproval(
            detail.submission.id,
            selectedApprovalAssignment.id,
            { targets },
          ),
        );
      } else if (approvalFormData.action === "ESCALATE") {
        setDetail(
          await escalateSubmissionApproval(
            detail.submission.id,
            selectedApprovalAssignment.id,
            { targets },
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
      setErrorMessage(error instanceof Error ? error.message : "Unable to submit approval action.");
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
      setErrorMessage(error instanceof Error ? error.message : "Unable to send approval reminder.");
    }
  }

  async function handleSubmissionAction(event: FormEvent) {
    event.preventDefault();
    if (!detail) return;
    const metadata =
      submissionActionForm.effective_date &&
      ["EXTENSION_REQUESTED", "EXTENSION_APPROVED"].includes(submissionActionForm.action)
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
      setSubmissionActionForm((current) => ({ ...current, effective_date: "", reason: "", comments: "" }));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to apply submission action.");
    }
  }

  function handleOpenArtifact(artifactUrl: string) {
    try {
      openExternalUrl(artifactUrl);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to open artifact link.");
    }
  }

  return {
    id,
    detail,
    isLoading,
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
    taskAssignees,
    selectedSubmissionAction,
    selectedApprovalAction,
    derived,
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
    handleAddTask,
    handleUpdateTaskStatus,
    handleAddArtifact,
    handleArchiveArtifact,
    handleAddComment,
    handleApprovalAction,
    handleRemindApproval,
    handleSubmissionAction,
    handleOpenArtifact,
  };
}
