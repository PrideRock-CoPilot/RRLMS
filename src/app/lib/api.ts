/**
 * Breadcrumbs: src > app > lib > api
 * Purpose: Provide the api shared module used across the application.
 * Public contract: Exports the shared JSON request helper plus typed request errors and optional activity-tracking metadata.
 */
import { finishTrackedActivity, startTrackedActivity } from "./activityStore";
import { type ApiRequestOptions, resolveTrackingMetadata } from "./apiTracking";
import { invalidateReadCache } from "./requestCache";

export class ApiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

// Section: shared request transport

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
  options?: ApiRequestOptions,
): Promise<T> {
  const method = normalizeMethod(init?.method);
  const trackingMetadata = resolveTrackingMetadata(path, method, options?.tracking);
  const activityId = trackingMetadata
    ? startTrackedActivity({
        kind: method === "GET" ? "refresh" : "mutation",
        scenario: trackingMetadata.scenario,
        label: trackingMetadata.label,
        cacheKey: trackingMetadata.cacheKey,
      })
    : null;

  try {
    const response = await fetch(path, {
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      ...init,
    });

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`;
      try {
        const payload = await response.json();
        const detailMessage = formatApiErrorDetail(payload?.detail);
        if (detailMessage) {
          errorMessage = detailMessage;
        } else if (payload?.error) {
          errorMessage = payload.error;
        }
      } catch {
        // Keep the default message when the response body is not JSON.
      }
      throw new ApiRequestError(errorMessage, response.status);
    }

    if (method !== "GET") {
      invalidateReadCache(
        trackingMetadata?.invalidateCachePrefixes ??
          inferCacheInvalidationPrefixes(path),
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } finally {
    if (activityId) {
      finishTrackedActivity(activityId);
    }
  }
}

function formatApiErrorDetail(detail: unknown): string | null {
  if (typeof detail === "string" && detail.trim() !== "") {
    return detail;
  }

  if (Array.isArray(detail)) {
    const messages = detail
      .map((entry) => {
        if (typeof entry === "string") {
          return entry;
        }

        if (entry && typeof entry === "object" && "msg" in entry) {
          const message = (entry as { msg?: unknown }).msg;
          return typeof message === "string" ? message : null;
        }

        return null;
      })
      .filter((message): message is string => Boolean(message));

    if (messages.length > 0) {
      return messages.join("; ");
    }
  }

  return null;
}

function normalizeMethod(method: string | null | undefined) {
  return (method ?? "GET").toUpperCase();
}
