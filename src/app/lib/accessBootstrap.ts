/**
 * Breadcrumbs: src > app > lib > access bootstrap
 * Purpose: Centralize startup-safe access snapshot loading for the shell.
 * Public contract: Exports a fallback access snapshot builder plus a shared
 *   fetch helper used by startup and layout access bootstrap flows.
 */
import { ApiRequestError } from "./api";
import { fetchCurrentAccess } from "./rrlmsApi";
import type { CurrentAccessData } from "./rrlmsModels";

export function createFallbackAccessSnapshot(): CurrentAccessData {
  return {
    actor: {
      actorName: "Databricks User",
      actorEmail: "identity unavailable",
      actorRole: "REQUESTER",
      authMode: "anonymous",
      hasAccess: false,
      directoryGroups: [],
    },
    pendingAgreements: [],
    accessRequests: [],
  };
}

export async function fetchCurrentAccessSnapshot(): Promise<CurrentAccessData> {
  try {
    return await fetchCurrentAccess();
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) {
      return createFallbackAccessSnapshot();
    }
    throw error;
  }
}

