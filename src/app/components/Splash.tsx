/**
 * Breadcrumbs: src > app > components > Splash
 * Purpose: Render the branded splash experience while the app shell performs ALL startup work.
 * Public contract: Exports the splash component used during startup. Fires real work (health check,
 *   access prefetch, dashboard prefetch) during the splash and reports progress as each completes.
 */
import { useCallback, useEffect, useRef, useState } from "react";

import { BrandLockup } from "./BrandLockup";
import { APP_BRAND, BRAND_CSS_VARS, SUPPORT_SURFACE_BACKGROUND } from "../lib/brand";

export type StartupPhase = "health" | "access" | "dashboard";

export type StartupTask = {
  phase: StartupPhase;
  run: () => Promise<void>;
};

interface SplashProps {
  tasks: StartupTask[];
  onComplete: () => void;
  onError: (phase: StartupPhase, error: unknown) => void;
}

const PHASE_LABELS: Record<StartupPhase, string> = {
  health: "Validating database connection...",
  access: "Resolving your Databricks identity and access policy...",
  dashboard: "Compiling dashboard shell and preloading workspace data...",
};

const MIN_DISPLAY_MS = 1200;

export default function Splash({ tasks, onComplete, onError }: SplashProps) {
  const [completedPhases, setCompletedPhases] = useState<Set<StartupPhase>>(new Set());
  const [activePhase, setActivePhase] = useState<StartupPhase>("health");
  const [isDone, setIsDone] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const startedRef = useRef(Date.now());
  const ranRef = useRef(false);

  const totalPhases = tasks.length;
  const progress = totalPhases > 0 ? Math.round((completedPhases.size / totalPhases) * 100) : 0;

  const runAllTasks = useCallback(async () => {
    if (ranRef.current) return;
    ranRef.current = true;

    // Run tasks in declared order. Sequential execution guarantees the access
    // task sets the actor scope before the dashboard task seeds its cache
    // entry, and any startup error aborts the splash handoff.
    for (const task of tasks) {
      setActivePhase(task.phase);
      try {
        await task.run();
      } catch (err) {
        onError(task.phase, err);
        return;
      }
      setCompletedPhases((prev) => new Set(prev).add(task.phase));
    }

    // Ensure minimum display time for visual polish
    const elapsed = Date.now() - startedRef.current;
    if (elapsed < MIN_DISPLAY_MS) {
      await new Promise((resolve) => setTimeout(resolve, MIN_DISPLAY_MS - elapsed));
    }

    setIsDone(true);
  }, [tasks, onError]);

  useEffect(() => {
    void runAllTasks();
  }, [runAllTasks]);

  useEffect(() => {
    if (!isDone) return;
    setIsFadingOut(true);
    const timer = setTimeout(() => onComplete(), 500);
    return () => clearTimeout(timer);
  }, [isDone, onComplete]);

  const currentLabel = isDone
    ? "Ready"
    : PHASE_LABELS[activePhase] ?? "Starting up...";

  return (
    <div
      style={{
        ...BRAND_CSS_VARS,
        backgroundImage: SUPPORT_SURFACE_BACKGROUND,
        opacity: isFadingOut ? 0 : 1,
      }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center transition-opacity duration-500"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[linear-gradient(180deg,rgba(10,36,88,0.08),transparent)]" />

      <div className="max-w-4xl px-8 text-center">
        <div className="space-y-8 rounded-[32px] border border-[color:var(--brand-border)] bg-white/92 px-8 py-10 shadow-[0_30px_80px_rgba(16,35,67,0.12)] backdrop-blur">
          <div className="flex justify-center">
            <BrandLockup
              align="center"
              productLabel={APP_BRAND.internalLabel}
              productName={APP_BRAND.productName}
            />
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[color:var(--brand-primary)]">
              Workspace launch sequence
            </p>
            <p className="mx-auto max-w-2xl text-base leading-7 text-slate-600">
              Preparing governed reporting workflows, Databricks services, and audit-ready workspace context.
            </p>
          </div>

          <div className="mx-auto max-w-sm space-y-3">
            <div className="h-1.5 overflow-hidden rounded-full bg-[color:var(--brand-border)]">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${isDone ? 100 : Math.max(progress, 10)}%`,
                  background: `linear-gradient(90deg, ${APP_BRAND.colors.primary} 0%, ${APP_BRAND.colors.primaryDark} 70%, ${APP_BRAND.colors.accent} 100%)`,
                }}
              />
            </div>
            <p className="text-sm font-medium text-slate-500">
              {currentLabel}
            </p>
          </div>

          {!isDone && (
            <div className="mx-auto flex max-w-xs flex-col gap-1.5 text-left text-xs text-slate-400">
              {tasks.map((task) => (
                <div key={task.phase} className="flex items-center gap-2">
                  {completedPhases.has(task.phase) ? (
                    <span className="text-emerald-500">&#10003;</span>
                  ) : task.phase === activePhase ? (
                    <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-[color:var(--brand-primary)] border-t-transparent" />
                  ) : (
                    <span className="text-slate-300">&#9679;</span>
                  )}
                  <span className={completedPhases.has(task.phase) ? "text-slate-500" : ""}>
                    {PHASE_LABELS[task.phase]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="absolute bottom-8 text-center">
        <p className="text-xs font-medium tracking-[0.14em] text-[color:var(--brand-muted)]">
          {APP_BRAND.companyName} internal platform
        </p>
      </div>
    </div>
  );
}
