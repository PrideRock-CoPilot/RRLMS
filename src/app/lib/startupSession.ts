/**
 * Breadcrumbs: src > app > lib > startup session
 * Purpose: Persist recent startup state long enough to avoid replaying the
 *   boot sequence on ordinary browser refreshes.
 * Public contract: Exports snapshot helpers for App.tsx and a dashboard route
 *   preloader used during splash handoff.
 */
import type { StartupData } from "./startupData";

export const STARTUP_SESSION_STORAGE_KEY = "rrlms.startup-session";
export const STARTUP_SESSION_TTL_MS = 5 * 60 * 1000;

type StoredStartupSnapshot = {
  version: 1;
  savedAt: number;
  data: StartupData;
};

const dashboardRoutePreload = import("../pages/Dashboard");

export function loadStartupSnapshot(): StartupData | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const rawValue = window.sessionStorage.getItem(STARTUP_SESSION_STORAGE_KEY);
    if (!rawValue) {
      return null;
    }

    const parsed = JSON.parse(rawValue) as StoredStartupSnapshot;
    if (!isStoredStartupSnapshot(parsed)) {
      clearStartupSnapshot();
      return null;
    }

    if (Date.now() - parsed.savedAt > STARTUP_SESSION_TTL_MS) {
      clearStartupSnapshot();
      return null;
    }

    return parsed.data;
  } catch {
    clearStartupSnapshot();
    return null;
  }
}

export function saveStartupSnapshot(data: StartupData) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.setItem(
      STARTUP_SESSION_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        savedAt: Date.now(),
        data,
      } satisfies StoredStartupSnapshot),
    );
  } catch {
    // Ignore session storage failures and keep the startup state in memory.
  }
}

export function clearStartupSnapshot() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.removeItem(STARTUP_SESSION_STORAGE_KEY);
  } catch {
    // Ignore session storage failures while clearing stale startup state.
  }
}

export function preloadDashboardRoute() {
  return dashboardRoutePreload;
}

function isStoredStartupSnapshot(value: unknown): value is StoredStartupSnapshot {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<StoredStartupSnapshot>;
  return (
    candidate.version === 1 &&
    typeof candidate.savedAt === "number" &&
    Boolean(candidate.data) &&
    typeof candidate.data === "object" &&
    "access" in candidate.data &&
    "dashboard" in candidate.data
  );
}
