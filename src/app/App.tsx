/**
 * Breadcrumbs: src > app > App
 * Purpose: Bootstrap the RRLMS application with a single unified startup screen.
 * Public contract: Exports the root App component mounted by main.tsx.
 *
 * Startup runs inside the Splash component. Health check, access prefetch, and
 * dashboard prefetch all execute during the splash so the user sees one branded
 * launch surface instead of stacked loading screens. Recent startup state is
 * persisted in session storage so a browser refresh rehydrates the page instead
 * of replaying the full boot sequence.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { RouterProvider } from "react-router";
import { AppStartupError } from "./components/AppStartupError";
import Splash, { type StartupPhase, type StartupTask } from "./components/Splash";
import { fetchCurrentAccessSnapshot } from "./lib/accessBootstrap";
import { isPresentationModeEnabled } from "./lib/presentationMode";
import { buildRuntimeStatusFallback, fetchRuntimeStatus, type RuntimeStatusData } from "./lib/runtimeStatus";
import { GlobalActivityProvider } from "./lib/activityContext";
import { getCurrentActorScope, setCurrentActorScope } from "./lib/activitySession";
import { setReadCacheEntry } from "./lib/requestCache";
import type { CurrentAccessData, DashboardData } from "./lib/rrlmsModels";
import { fetchDashboard } from "./lib/rrlmsApi";
import { type StartupData, StartupDataProvider } from "./lib/startupData";
import {
  clearStartupSnapshot,
  loadStartupSnapshot,
  preloadDashboardRoute,
  saveStartupSnapshot,
} from "./lib/startupSession";
import { router } from "./routes";

// Section: startup bootstrap

const EMPTY_STARTUP_DATA: StartupData = { access: null, dashboard: null };

export default function App() {
  const isPresentationMode = isPresentationModeEnabled();
  const initialStartupData = isPresentationMode
    ? EMPTY_STARTUP_DATA
    : loadStartupSnapshot() ?? EMPTY_STARTUP_DATA;
  const hasStartupSnapshot =
    initialStartupData.access !== null || initialStartupData.dashboard !== null;
  const [showSplash, setShowSplash] = useState(
    () => !isPresentationMode && !hasStartupSnapshot,
  );
  const [isStartupReady, setIsStartupReady] = useState(
    () => isPresentationMode || hasStartupSnapshot,
  );
  const [startupError, setStartupError] = useState<RuntimeStatusData | null>(null);
  const [isRetryingStartup, setIsRetryingStartup] = useState(false);
  const [startupData, setStartupData] = useState<StartupData>(initialStartupData);

  // Refs collect prefetched data from async tasks; read synchronously in handleSplashComplete.
  const accessRef = useRef<CurrentAccessData | null>(initialStartupData.access);
  const dashboardRef = useRef<DashboardData | null>(initialStartupData.dashboard);

  useEffect(() => {
    if (!startupData.access) {
      return;
    }

    const actorScope = startupData.access.actor.actorEmail;
    setCurrentActorScope(actorScope);
    setReadCacheEntry(actorScope, "access:current", startupData.access);

    if (startupData.dashboard) {
      setReadCacheEntry(actorScope, "dashboard", startupData.dashboard);
      void preloadDashboardRoute();
    }
  }, [startupData]);

  // Stable task list — defined once, passed to Splash.
  const [startupTasks] = useState<StartupTask[]>(() => [
    {
      phase: "health" as StartupPhase,
      run: async () => {
        const status = await fetchRuntimeStatus({ refresh: true });
        if (!status.ready) {
          throw status;
        }
      },
    },
    {
      phase: "access" as StartupPhase,
      run: async () => {
        const access = await fetchCurrentAccessSnapshot();
        const actorScope = access.actor.actorEmail;
        setCurrentActorScope(actorScope);
        setReadCacheEntry(actorScope, "access:current", access);
        accessRef.current = access;
      },
    },
    {
      phase: "dashboard" as StartupPhase,
      run: async () => {
        const currentAccess = accessRef.current;
        if (
          !currentAccess ||
          currentAccess.actor.authMode === "anonymous" ||
          !currentAccess.actor.hasAccess
        ) {
          dashboardRef.current = null;
          return;
        }

        const [dashboard] = await Promise.all([
          fetchDashboard(),
          preloadDashboardRoute(),
        ]);
        setReadCacheEntry(getCurrentActorScope(), "dashboard", dashboard);
        dashboardRef.current = dashboard;
      },
    },
  ]);

  const handleSplashComplete = useCallback(() => {
    // Transfer prefetched data into React state so the context provider
    // delivers it synchronously on the very first render of Layout / Dashboard.
    const nextStartupData = {
      access: accessRef.current,
      dashboard: dashboardRef.current,
    };
    setStartupData(nextStartupData);
    if (nextStartupData.access) {
      saveStartupSnapshot(nextStartupData);
    } else {
      clearStartupSnapshot();
    }
    setShowSplash(false);
    setIsStartupReady(true);
  }, []);

  const handleSplashError = useCallback((phase: StartupPhase, error: unknown) => {
    clearStartupSnapshot();

    if (error && typeof error === "object" && "ready" in error) {
      setStartupError(error as RuntimeStatusData);
      setShowSplash(false);
      return;
    }

    const fallbackMessage =
      phase === "health"
        ? "Unable to reach the RRLMS runtime health endpoint."
        : phase === "access"
          ? "Unable to load the current user access snapshot."
          : "Unable to preload the dashboard workspace.";

    setStartupError(
      buildRuntimeStatusFallback(
        error instanceof Error ? error.message : fallbackMessage,
      ),
    );
    setShowSplash(false);
  }, []);

  function handleRetry() {
    setIsRetryingStartup(true);
    setStartupError(null);
    setIsStartupReady(false);
    clearStartupSnapshot();
    accessRef.current = null;
    dashboardRef.current = null;
    setStartupData(EMPTY_STARTUP_DATA);
    setShowSplash(true);
    setIsRetryingStartup(false);
  }

  return (
    <GlobalActivityProvider>
      {showSplash ? (
        <Splash
          tasks={startupTasks}
          onComplete={handleSplashComplete}
          onError={handleSplashError}
        />
      ) : null}

      {!showSplash && !isStartupReady && startupError ? (
        <AppStartupError
          runtimeStatus={startupError}
          isRetrying={isRetryingStartup}
          onRetry={handleRetry}
        />
      ) : null}

      {!showSplash && isStartupReady ? (
        <StartupDataProvider value={startupData}>
          <RouterProvider router={router} />
        </StartupDataProvider>
      ) : null}
    </GlobalActivityProvider>
  );
}
