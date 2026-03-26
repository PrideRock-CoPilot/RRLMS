/**
 * Breadcrumbs: src > app > features > submission-detail > submission task modal
 * Purpose: Render the add-task dialog for the submission detail feature.
 * Public contract: Exports the task modal component for the submission detail page.
 */
import type { FormEvent } from "react";
import { XCircle } from "lucide-react";

import type { TaskFormData } from "./submissionDetailModels";

type SubmissionTaskModalProps = {
  isOpen: boolean;
  taskFormData: TaskFormData;
  taskAssignees: string[];
  onTaskFormChange: (patch: Partial<TaskFormData>) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
};

export function SubmissionTaskModal({
  isOpen,
  taskFormData,
  taskAssignees,
  onTaskFormChange,
  onClose,
  onSubmit,
}: SubmissionTaskModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-xl font-bold text-gray-800">Add New Task</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" title="Close dialog" aria-label="Close dialog">
            <XCircle className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={(event) => void onSubmit(event)} className="p-6">
          <div className="space-y-4">
            <label className="block text-sm font-medium text-gray-700">
              Task Name *
              <input
                type="text"
                value={taskFormData.task_name}
                onChange={(event) => onTaskFormChange({ task_name: event.target.value })}
                required
                title="Task name"
                placeholder="Data extraction and validation"
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="block text-sm font-medium text-gray-700">
                Assignee *
                <select
                  value={taskFormData.assignee}
                  onChange={(event) => onTaskFormChange({ assignee: event.target.value })}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  title="Select task assignee"
                >
                  {taskAssignees.map((assignee) => (
                    <option key={assignee} value={assignee}>{assignee}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Due Date *
                <input
                  type="date"
                  value={taskFormData.due_date}
                  onChange={(event) => onTaskFormChange({ due_date: event.target.value })}
                  required
                  title="Task due date"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                />
              </label>
            </div>
            <label className="block text-sm font-medium text-gray-700">
              Description
              <textarea
                value={taskFormData.description}
                onChange={(event) => onTaskFormChange({ description: event.target.value })}
                rows={3}
                title="Task description"
                placeholder="Describe the work required for this task"
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              />
            </label>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-md border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" className="rounded-md bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]">
              Add Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
