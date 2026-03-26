/**
 * Breadcrumbs: src > app > features > submission-detail > submission detail work item handlers
 * Purpose: Encapsulate submission-detail task, artifact, and comment mutations outside the page hook.
 * Public contract: Exports work-item handler factories used by the submission detail page handler facade.
 */

import type { Dispatch, FormEvent, SetStateAction } from "react";

import {
  addSubmissionArtifact,
  addSubmissionComment,
  addSubmissionTask,
  archiveSubmissionArtifact,
  updateSubmissionTask,
} from "../../lib/rrlmsApi";
import { openExternalUrl } from "../../lib/download";
import type { SubmissionDetailData, SubmissionTask } from "../../lib/rrlmsModels";
import {
  type ArtifactFormData,
  type TaskFormData,
} from "./submissionDetailModels";
import { createDefaultArtifactFormData, createTaskFormForSubmission } from "./submissionDetailDefaults";

type WorkItemDeps = {
  artifactFormData: ArtifactFormData;
  detail: SubmissionDetailData | null;
  enqueueTaskMutation: <T>(operation: () => Promise<T>) => Promise<T>;
  getPendingTaskStatusById: () => Record<string, SubmissionTask["status"]>;
  newComment: string;
  setArtifactFormData: Dispatch<SetStateAction<ArtifactFormData>>;
  setDetail: Dispatch<SetStateAction<SubmissionDetailData | null>>;
  setErrorMessage: Dispatch<SetStateAction<string>>;
  setNewComment: Dispatch<SetStateAction<string>>;
  setNotice: Dispatch<SetStateAction<string>>;
  setPendingTaskStatusById: Dispatch<
    SetStateAction<Record<string, SubmissionTask["status"]>>
  >;
  setShowArtifactModal: Dispatch<SetStateAction<boolean>>;
  setShowTaskModal: Dispatch<SetStateAction<boolean>>;
  setTaskFormData: Dispatch<SetStateAction<TaskFormData>>;
  taskFormData: TaskFormData;
};

// Section: work item handler factory

export function createSubmissionDetailWorkItemHandlers({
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
}: WorkItemDeps) {
  async function handleAddTask(event: FormEvent) {
    event.preventDefault();
    if (!detail) {
      return;
    }
    try {
      const nextDetail = await addSubmissionTask(detail.submission.id, taskFormData);
      setDetail(nextDetail);
      setNotice("Task added successfully.");
      setShowTaskModal(false);
      setTaskFormData(
        createTaskFormForSubmission(
          detail.submission.assigned_analyst,
          detail.submission.due_to_plan,
        ),
      );
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to add task.");
    }
  }

  async function handleUpdateTaskStatus(
    taskId: string,
    status: SubmissionTask["status"],
  ) {
    if (!detail) {
      return;
    }
    const task = detail.tasks.find((item) => item.id === taskId);
    if (!task) {
      return;
    }
    setErrorMessage("");
    setPendingTaskStatusById((current) => ({
      ...current,
      [taskId]: status,
    }));
    setDetail((current) =>
      current ? applyTaskStatusToDetail(current, taskId, status) : current,
    );
    setNotice(buildPendingTaskNotice(task.task_name, status));
    try {
      const nextDetail = await enqueueTaskMutation(() =>
        updateSubmissionTask(detail.submission.id, taskId, {
          status,
          assignee: task.assignee,
          due_date: task.due_date,
          description: task.description,
        }),
      );
      setPendingTaskStatusById((current) => {
        const nextPending = { ...current };
        delete nextPending[taskId];
        setDetail(applyPendingTaskStatuses(nextDetail, nextPending));
        return nextPending;
      });
      setNotice(`Task status updated to ${status.replaceAll("_", " ")}.`);
    } catch (error) {
      const nextPending = { ...getPendingTaskStatusById() };
      delete nextPending[taskId];
      setPendingTaskStatusById(nextPending);
      setDetail((current) =>
        current
          ? applyPendingTaskStatuses(
              applyTaskStatusToDetail(current, taskId, task.status, task.completed_at),
              nextPending,
            )
          : current,
      );
      setErrorMessage(error instanceof Error ? error.message : "Unable to update task.");
    }
  }

  async function handleAddArtifact(event: FormEvent) {
    event.preventDefault();
    if (!detail) {
      return;
    }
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
    if (!detail || !window.confirm("Archive this artifact?")) {
      return;
    }
    try {
      setDetail(await archiveSubmissionArtifact(detail.submission.id, artifactId));
      setNotice("Artifact archived successfully.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to archive artifact.");
    }
  }

  async function handleAddComment(event: FormEvent) {
    event.preventDefault();
    if (!detail || newComment.trim() === "") {
      return;
    }
    try {
      setDetail(await addSubmissionComment(detail.submission.id, { content: newComment.trim() }));
      setNotice("Comment posted successfully.");
      setNewComment("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to post comment.");
    }
  }

  function handleOpenArtifact(artifactUrl: string) {
    try {
      openExternalUrl(artifactUrl);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to open artifact link.",
      );
    }
  }

  return {
    handleAddTask,
    handleUpdateTaskStatus,
    handleAddArtifact,
    handleArchiveArtifact,
    handleAddComment,
    handleOpenArtifact,
  };
}

function applyPendingTaskStatuses(
  detail: SubmissionDetailData,
  pendingTaskStatusById: Record<string, SubmissionTask["status"]>,
) {
  return Object.entries(pendingTaskStatusById).reduce(
    (currentDetail, [taskId, status]) =>
      applyTaskStatusToDetail(currentDetail, taskId, status),
    detail,
  );
}

function applyTaskStatusToDetail(
  detail: SubmissionDetailData,
  taskId: string,
  status: SubmissionTask["status"],
  completedAtOverride?: string | null,
): SubmissionDetailData {
  const optimisticCompletedAt =
    status === "COMPLETED"
      ? completedAtOverride ?? new Date().toISOString()
      : null;
  return {
    ...detail,
    tasks: detail.tasks.map((task) =>
      task.id === taskId
        ? {
            ...task,
            status,
            completed_at: optimisticCompletedAt,
          }
        : task,
    ),
  };
}

function buildPendingTaskNotice(taskName: string, status: SubmissionTask["status"]) {
  if (status === "COMPLETED") {
    return `Recording ${taskName} as completed and checking for dependent workflow steps...`;
  }
  return `Saving ${taskName} as ${status.replaceAll("_", " ")}...`;
}
