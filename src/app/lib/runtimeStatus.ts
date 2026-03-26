/**
 * Breadcrumbs: src > app > lib > runtime status
 * Purpose: Load and map the backend startup-readiness contract for the frontend shell.
 * Public contract: Exports fetchRuntimeStatus and RuntimeStatusData for startup validation flows.
 */
import { runTrackedActivity } from "./activityStore";

type RuntimeStatusPayload = {
  ready?: unknown;
  status?: unknown;
  message?: unknown;
  checked_at?: unknown;
  data_backend?: unknown;
  catalog?: unknown;
  schema?: unknown;
  failure_code?: unknown;
  missing_tables?: unknown;
  error_detail?: unknown;
};

export type RuntimeStatusData = {
  ready: boolean;
  status: string;
  message: string;
  checkedAt: string;
  dataBackend: string;
  catalog: string | null;
  schema: string | null;
  failureCode: string | null;
  missingTables: string[];
  errorDetail: string | null;
};

export async function fetchRuntimeStatus(options?: {
  refresh?: boolean;
}): Promise<RuntimeStatusData> {
  const searchParams = new URLSearchParams();
  if (options?.refresh) {
    searchParams.set("refresh", "true");
  }

  const response = await runTrackedActivity(
    {
      kind: "startup",
      scenario: "startup",
      label: options?.refresh
        ? "Rechecking database connection and schema..."
        : "Validating database connection and schema...",
      cacheKey: "startup:health",
    },
    () =>
      fetch(
        searchParams.size > 0
          ? `/api/health?${searchParams.toString()}`
          : "/api/health",
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      ),
  );

  let payload: RuntimeStatusPayload | null = null;
  try {
    payload = (await response.json()) as RuntimeStatusPayload;
  } catch {
    payload = null;
  }

  if (payload) {
    return mapRuntimeStatus(payload);
  }

  throw new Error(`Runtime status request failed with status ${response.status}`);
}

export function buildRuntimeStatusFallback(message: string): RuntimeStatusData {
  return {
    ready: false,
    status: "error",
    message,
    checkedAt: new Date().toISOString(),
    dataBackend: "unknown",
    catalog: null,
    schema: null,
    failureCode: "startup_check_failed",
    missingTables: [],
    errorDetail: null,
  };
}

function mapRuntimeStatus(payload: RuntimeStatusPayload): RuntimeStatusData {
  return {
    ready: payload.ready === true,
    status: asString(payload.status, "error"),
    message: asString(payload.message, "RRLMS startup validation failed."),
    checkedAt: asString(payload.checked_at, ""),
    dataBackend: asString(payload.data_backend, "unknown"),
    catalog: asNullableString(payload.catalog),
    schema: asNullableString(payload.schema),
    failureCode: asNullableString(payload.failure_code),
    missingTables: Array.isArray(payload.missing_tables)
      ? payload.missing_tables.filter((value): value is string => typeof value === "string")
      : [],
    errorDetail: asNullableString(payload.error_detail),
  };
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() !== "" ? value : fallback;
}

function asNullableString(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value : null;
}
