/**
 * Breadcrumbs: src > app > features > submission-detail > submission work items tab
 * Purpose: Render submission tasks and artifacts alongside the shared comments panel.
 * Public contract: Exports the work-items tab component for the submission detail feature.
 */
import type { ReactNode } from "react";
import {
  CheckCheck,
  Download,
  FileText,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";

import type {
  SubmissionArtifact,
  SubmissionTask,
  SlaStatus,
} from "../../lib/rrlmsModels";
import {
  EmptyPanelState,
  type SlaBadge,
  SectionPanel,
} from "./submissionDetailUi";
import { TASK_STATUSES } from "../../lib/domain";

// Section: work-items tab component

const TASK_STATUS_LABEL: Record<string, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

type SubmissionWorkItemsTabProps = {
  tasks: SubmissionTask[];
  artifacts: SubmissionArtifact[];
  commentsPanel: ReactNode;
  pendingTaskStatusById: Record<string, SubmissionTask["status"]>;
  onOpenTaskModal: () => void;
  onOpenArtifactModal: () => void;
  onUpdateTaskStatus: (taskId: string, status: SubmissionTask["status"]) => Promise<void>;
  onOpenArtifact: (artifactUrl: string) => void;
  onArchiveArtifact: (artifactId: string) => Promise<void>;
  getTaskStatusIcon: (status: SubmissionTask["status"]) => ReactNode;
  getTaskStatusColor: (status: SubmissionTask["status"]) => string;
  getSlaBadge: (status: SlaStatus, daysUntilDue?: number) => SlaBadge;
};

export function SubmissionWorkItemsTab({
  tasks,
  artifacts,
  commentsPanel,
  pendingTaskStatusById,
  onOpenTaskModal,
  onOpenArtifactModal,
  onUpdateTaskStatus,
  onOpenArtifact,
  onArchiveArtifact,
  getTaskStatusIcon,
  getTaskStatusColor,
  getSlaBadge,
}: SubmissionWorkItemsTabProps) {
  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(24rem,1fr)]">
      <div className="space-y-6">
        <SectionPanel
          title="Tasks"
          icon={<CheckCheck className="h-5 w-5 text-[var(--primary)]" />}
          action={
            <button
              onClick={onOpenTaskModal}
              className="flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[color:var(--brand-header-start)]"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </button>
          }
        >
          {tasks.length === 0 ? (
            <EmptyPanelState message="No tasks have been created for this submission yet." />
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => {
                const taskSla = getSlaBadge(task.sla_status);
                const pendingStatus = pendingTaskStatusById[task.id];
                const isSavingTask = Boolean(pendingStatus);

                return (
                  <div
                    key={task.id}
                    data-testid={`submission-task-${task.id}`}
                    className="rounded-lg border border-gray-200 p-4"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex flex-1 items-start gap-3">
                        <div className="mt-0.5">{getTaskStatusIcon(task.status)}</div>
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-gray-900">{task.task_name}</h3>
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getTaskStatusColor(
                                task.status,
                              )}`}
                            >
                              {task.status.replaceAll("_", " ")}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${taskSla.className}`}
                            >
                              {taskSla.label}
                            </span>
                            {isSavingTask ? (
                              <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-800">
                                Saving
                              </span>
                            ) : null}
                          </div>

                          <div className="grid gap-1 text-sm text-gray-600 sm:grid-cols-2">
                            <p>Assignee: {task.assignee}</p>
                            <p>Due: {task.due_date}</p>
                            {task.completed_at ? (
                              <p className="sm:col-span-2">Completed: {task.completed_at}</p>
                            ) : null}
                          </div>

                          {task.description ? (
                            <p className="text-sm text-gray-700">{task.description}</p>
                          ) : null}
                          {isSavingTask ? (
                            <p className="text-sm text-sky-700">
                              {pendingStatus === "COMPLETED"
                                ? "Recording completion and checking for dependent workflow steps..."
                                : `Saving status as ${pendingStatus.replaceAll("_", " ")}...`}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      {task.status !== "CANCELLED" ? (
                        <select
                          value={task.status}
                          disabled={isSavingTask}
                          onChange={(event) =>
                            void onUpdateTaskStatus(
                              task.id,
                              event.target.value as SubmissionTask["status"],
                            )
                          }
                          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] disabled:cursor-wait disabled:opacity-70"
                          title="Update task status"
                          aria-label="Update task status"
                        >
                          {TASK_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {TASK_STATUS_LABEL[s] ?? s}
                            </option>
                          ))}
                        </select>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SectionPanel>

        <SectionPanel
          title="Artifacts"
          icon={<FileText className="h-5 w-5 text-[var(--primary)]" />}
          action={
            <button
              onClick={onOpenArtifactModal}
              className="flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[color:var(--brand-header-start)]"
            >
              <Upload className="h-4 w-4" />
              Upload Artifact
            </button>
          }
        >
          {artifacts.length === 0 ? (
            <EmptyPanelState message="No artifacts have been uploaded for this submission yet." />
          ) : (
            <div className="space-y-3">
              {artifacts.map((artifact) => (
                <div
                  key={artifact.id}
                  data-testid={`submission-artifact-${artifact.id}`}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex flex-1 items-start gap-3">
                      <div className="mt-0.5 rounded-lg bg-slate-100 p-2">
                        <FileText className="h-4 w-4 text-gray-500" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-gray-900">{artifact.artifact_name}</h3>
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
                            {artifact.status}
                          </span>
                        </div>

                        <div className="grid gap-1 text-sm text-gray-600 sm:grid-cols-2">
                          <p>Type: {artifact.artifact_type}</p>
                          <p>Version: {artifact.version}</p>
                          <p>Uploaded by: {artifact.uploaded_by}</p>
                          <p>Uploaded at: {artifact.uploaded_at}</p>
                          <p className="sm:col-span-2">Size: {artifact.file_size || "-"}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onOpenArtifact(artifact.artifact_url)}
                        className="rounded p-2 text-blue-600 hover:bg-blue-50"
                        title="Download"
                        aria-label="Download"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      {artifact.status !== "Archived" ? (
                        <button
                          onClick={() => void onArchiveArtifact(artifact.id)}
                          className="rounded p-2 text-red-600 hover:bg-red-50"
                          title="Archive"
                          aria-label="Archive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionPanel>
      </div>

      {commentsPanel}
    </div>
  );
}
