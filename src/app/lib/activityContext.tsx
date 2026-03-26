/**
 * Breadcrumbs: src > app > lib > activity context
 * Purpose: Expose the shared activity snapshot to React components through one provider and hook.
 * Public contract: Exports GlobalActivityProvider and useGlobalActivity for shell and page-level feedback.
 */
import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  getActivitySnapshot,
  subscribeToActivityStore,
} from "./activityStore";
import type { ActivitySnapshot } from "./activityTypes";

const ActivityContext = createContext<ActivitySnapshot | null>(null);

function useActivityStoreSnapshot() {
  return useSyncExternalStore(
    subscribeToActivityStore,
    getActivitySnapshot,
    getActivitySnapshot,
  );
}

export function GlobalActivityProvider({
  children,
}: {
  children: ReactNode;
}) {
  const snapshot = useActivityStoreSnapshot();
  return (
    <ActivityContext.Provider value={snapshot}>
      {children}
    </ActivityContext.Provider>
  );
}

export function useGlobalActivity() {
  const context = useContext(ActivityContext);
  return context ?? useActivityStoreSnapshot();
}
