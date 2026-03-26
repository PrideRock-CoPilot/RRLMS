/**
 * Breadcrumbs: src > app > components > AppStartupError
 * Purpose: Render the startup validation error view when backend dependencies are unavailable.
 * Public contract: Exports the startup error component for the application shell.
 */
import { AlertTriangle, Database, RefreshCw, ShieldAlert } from "lucide-react";

import { BrandLockup } from "./BrandLockup";
import { BRAND_CSS_VARS, SUPPORT_SURFACE_BACKGROUND } from "../lib/brand";
import type { RuntimeStatusData } from "../lib/runtimeStatus";

type AppStartupErrorProps = {
  runtimeStatus: RuntimeStatusData;
  isRetrying?: boolean;
  onRetry: () => void;
};

const TITLE_BY_FAILURE_CODE: Record<string, string> = {
  database_unavailable: "Database Connection Unavailable",
  schema_incomplete: "Database Setup Required",
  startup_check_failed: "Startup Validation Failed",
};

export function AppStartupError({
  runtimeStatus,
  isRetrying = false,
  onRetry,
}: AppStartupErrorProps) {
  const title =
    (runtimeStatus.failureCode && TITLE_BY_FAILURE_CODE[runtimeStatus.failureCode]) ||
    "RRLMS Is Temporarily Unavailable";
  const locationLabel =
    runtimeStatus.catalog && runtimeStatus.schema
      ? `${runtimeStatus.catalog}.${runtimeStatus.schema}`
      : "Not configured";

  return (
    <div
      style={{ ...BRAND_CSS_VARS, backgroundImage: SUPPORT_SURFACE_BACKGROUND }}
      className="min-h-screen px-6 py-10 text-slate-900"
    >
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.2fr,0.8fr]">
        <section
          className="overflow-hidden rounded-[32px] border border-white/60 text-white shadow-[0_28px_80px_rgba(16,35,67,0.18)]"
          style={{ backgroundImage: "linear-gradient(180deg, var(--brand-header-start) 0%, var(--brand-primary) 100%)" }}
        >
          <div className="space-y-6 px-8 py-9 sm:px-10">
            <BrandLockup
              context="dark"
              compact
              productLabel="Operational readiness"
              productName="Regulatory Reporting Lifecycle Management System"
            />

            <span className="inline-flex rounded-full border border-white/20 bg-white/8 px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-white/80">
              Startup Validation
            </span>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <ShieldAlert className="h-10 w-10 text-white/90" />
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-white/70">
                    RRLMS Runtime Check
                  </p>
                  <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">{title}</h1>
                </div>
              </div>
              <p className="max-w-2xl text-base leading-7 text-white/88 sm:text-lg">
                {runtimeStatus.message}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/70">
                  Backend
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <Database className="h-5 w-5 text-white/90" />
                  <div>
                    <p className="text-lg font-semibold">{runtimeStatus.dataBackend}</p>
                    <p className="text-sm text-white/70">{locationLabel}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/70">
                  Last Check
                </p>
                <p className="mt-3 text-lg font-semibold">
                  {runtimeStatus.checkedAt
                    ? new Date(runtimeStatus.checkedAt).toLocaleString()
                    : "Unavailable"}
                </p>
                <p className="mt-1 text-sm text-white/70">
                  Retry after database access or schema setup is corrected.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[32px] border border-[color:var(--brand-border)] bg-[rgba(252,250,245,0.92)] p-8 shadow-[0_20px_60px_rgba(65,83,75,0.12)] backdrop-blur">
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="inline-flex rounded-full bg-[color:var(--brand-surface)] px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-[color:var(--brand-primary)]">
                Recovery Path
              </p>
              <h2 className="text-2xl font-semibold text-slate-900">What to check</h2>
              <p className="text-sm leading-6 text-slate-600">
                RRLMS now fails closed when the database or required tables are unavailable, so
                users see a clear startup error instead of partial access screens.
              </p>
            </div>

            {runtimeStatus.missingTables.length > 0 ? (
              <div className="rounded-3xl border border-amber-200 bg-amber-50/90 p-5">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 text-amber-700" />
                  <div>
                    <p className="text-sm font-semibold text-amber-900">Missing required tables</p>
                    <p className="mt-1 text-sm text-amber-800">
                      {runtimeStatus.missingTables.length} RRLMS tables were not found in the
                      configured schema.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {runtimeStatus.missingTables.slice(0, 8).map((tableName) => (
                        <span
                          key={tableName}
                          className="rounded-full bg-white px-3 py-1 text-xs font-medium text-amber-900 shadow-sm"
                        >
                          {tableName}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {runtimeStatus.errorDetail ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                  Technical Detail
                </p>
                <p className="mt-3 break-words font-mono text-xs leading-6 text-slate-700">
                  {runtimeStatus.errorDetail}
                </p>
              </div>
            ) : null}

            <div className="space-y-3 rounded-3xl border border-[color:var(--brand-border)] bg-white/90 p-5">
              <p className="text-sm font-semibold text-slate-900">Recommended operator action</p>
              <p className="text-sm leading-6 text-slate-600">
                Confirm the Databricks SQL warehouse is reachable, then run the repo schema
                bootstrap if the `RRLMS_` tables have not been provisioned in this workspace.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onRetry}
                disabled={isRetrying}
                aria-label={isRetrying ? "Rechecking startup status" : "Retry startup validation checks"}
                className="inline-flex items-center gap-2 rounded-2xl bg-[color:var(--brand-primary)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[color:var(--brand-primary-dark)] disabled:cursor-not-allowed disabled:bg-[color:var(--brand-disabled)]"
              >
                <RefreshCw className={`h-4 w-4 ${isRetrying ? "animate-spin" : ""}`} />
                {isRetrying ? "Rechecking startup" : "Retry startup checks"}
              </button>

              <button
                type="button"
                onClick={() => window.location.reload()}
                aria-label="Reload the entire application"
                className="rounded-2xl border border-[color:var(--brand-border)] px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-[color:var(--brand-surface)]"
              >
                Reload application
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
