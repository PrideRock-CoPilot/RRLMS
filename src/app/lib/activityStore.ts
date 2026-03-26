/**
 * Breadcrumbs: src > app > lib > activity store
 * Purpose: Hold the shared frontend activity state so shell banners, loading screens, and request helpers stay coordinated.
 * Public contract: Exports imperative activity-tracking helpers plus subscription functions for React consumers.
 */
import type { ActivityMetadata, ActivityOperation, ActivitySnapshot } from "./activityTypes";

type ActivityListener = () => void;

const listeners = new Set<ActivityListener>();
const operations = new Map<string, ActivityOperation>();
let cachedSnapshot: ActivitySnapshot = {
  operations: [],
  latest: null,
  hasVisibleRefresh: false,
};

export function startTrackedActivity(metadata: ActivityMetadata) {
  const operation: ActivityOperation = {
    ...metadata,
    id: createActivityId(),
    startedAt: Date.now(),
  };
  operations.set(operation.id, operation);
  emitChange();
  return operation.id;
}

export function updateTrackedActivity(
  activityId: string,
  patch: Partial<Pick<ActivityOperation, "label" | "cacheKey" | "staleVisible">>,
) {
  const current = operations.get(activityId);
  if (!current) {
    return;
  }

  operations.set(activityId, {
    ...current,
    ...patch,
  });
  emitChange();
}

export function finishTrackedActivity(activityId: string) {
  if (!operations.delete(activityId)) {
    return;
  }
  emitChange();
}

export async function runTrackedActivity<T>(
  metadata: ActivityMetadata,
  action: () => Promise<T>,
) {
  const activityId = startTrackedActivity(metadata);
  try {
    return await action();
  } finally {
    finishTrackedActivity(activityId);
  }
}

export function subscribeToActivityStore(listener: ActivityListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getActivitySnapshot(): ActivitySnapshot {
  return cachedSnapshot;
}

function emitChange() {
  cachedSnapshot = buildSnapshot();
  for (const listener of listeners) {
    listener();
  }
}

function createActivityId() {
  return `activity-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function buildSnapshot(): ActivitySnapshot {
  const activeOperations = Array.from(operations.values()).sort(
    (left, right) => right.startedAt - left.startedAt,
  );

  return {
    operations: activeOperations,
    latest: activeOperations[0] ?? null,
    hasVisibleRefresh: activeOperations.some(
      (operation) => operation.staleVisible,
    ),
  };
}
