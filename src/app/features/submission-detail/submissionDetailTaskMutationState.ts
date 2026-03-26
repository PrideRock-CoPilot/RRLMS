/**
 * Breadcrumbs: src > app > features > submission-detail > submission detail task mutation state
 * Purpose: Keep pending task status and mutation queue state outside the route-level submission detail hook.
 * Public contract: Exports the submission-detail task mutation state hook used by useSubmissionDetailPage.
 */
import { useEffect, useRef, useState } from "react";

import type { SubmissionTask } from "../../lib/rrlmsModels";

// Section: task mutation queue state

export function useSubmissionDetailTaskMutationState(submissionId: string | undefined) {
  const [pendingTaskStatusById, setPendingTaskStatusById] = useState<Record<string, SubmissionTask["status"]>>({});
  const pendingTaskStatusByIdRef = useRef(pendingTaskStatusById);
  const taskMutationQueueRef = useRef(Promise.resolve<void>(undefined));

  useEffect(() => {
    setPendingTaskStatusById({});
  }, [submissionId]);

  useEffect(() => {
    pendingTaskStatusByIdRef.current = pendingTaskStatusById;
  }, [pendingTaskStatusById]);

  useEffect(() => {
    taskMutationQueueRef.current = Promise.resolve(undefined);
  }, [submissionId]);

  function enqueueTaskMutation<T>(operation: () => Promise<T>) {
    const queuedOperation = taskMutationQueueRef.current.then(operation, operation);
    taskMutationQueueRef.current = queuedOperation.then(() => undefined, () => undefined);
    return queuedOperation;
  }

  return {
    pendingTaskStatusById,
    setPendingTaskStatusById,
    getPendingTaskStatusById: () => pendingTaskStatusByIdRef.current,
    enqueueTaskMutation,
  };
}
