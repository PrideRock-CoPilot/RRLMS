/**
 * Breadcrumbs: src > app > lib > api tracking
 * Purpose: Keep request-activity metadata and cache invalidation rules out of the transport helper.
 * Public contract: Exports request tracking option types plus the shared metadata resolver used by api.ts.
 */
import type { ActivityMetadata, ActivityScenario } from "./activityTypes";

export type ApiRequestTrackingOptions = {
  track?: boolean;
  scenario?: ActivityScenario;
  label?: string;
  cacheKey?: string;
  invalidateCachePrefixes?: string[];
};

export type ApiRequestOptions = {
  tracking?: ApiRequestTrackingOptions;
};

type ResolvedTrackingMetadata = Pick<ActivityMetadata, "scenario" | "label" | "cacheKey"> & {
  invalidateCachePrefixes?: string[];
};

// Section: tracking metadata resolution

export function resolveTrackingMetadata(
  path: string,
  method: string,
  tracking: ApiRequestTrackingOptions | undefined,
): ResolvedTrackingMetadata | null {
  if (tracking?.track === false) {
    return null;
  }

  const inferred = inferTrackingMetadata(path, method);
  const shouldTrackRead = method === "GET" && (tracking !== undefined || inferred?.trackRead === true);
  const shouldTrackMutation = method !== "GET";
  if (!shouldTrackRead && !shouldTrackMutation) {
    return null;
  }

  return {
    scenario: tracking?.scenario ?? inferred?.scenario ?? "admin",
    label: tracking?.label ?? inferred?.label ?? "Working...",
    cacheKey: tracking?.cacheKey ?? inferred?.cacheKey,
    invalidateCachePrefixes: tracking?.invalidateCachePrefixes ?? inferCacheInvalidationPrefixes(path),
  };
}

function inferTrackingMetadata(path: string, method: string) {
  const normalizedPath = stripQueryString(path);

  if (normalizedPath === "/api/genie") {
    return { scenario: "genie" as const, label: "Loading Genie workspace...", cacheKey: "genie:shell", trackRead: true };
  }

  if (normalizedPath.startsWith("/api/genie/conversations/") && normalizedPath.endsWith("/messages")) {
    return { scenario: "genie" as const, label: "Loading Genie conversation...", cacheKey: normalizedPath, trackRead: true };
  }

  if (normalizedPath.startsWith("/api/genie/conversations")) {
    return {
      scenario: "genie" as const,
      label: method === "GET" ? "Loading Genie conversations..." : "Updating Genie conversation...",
      cacheKey: normalizedPath,
      trackRead: true,
    };
  }

  if (normalizedPath === "/api/catalog/form-config") {
    return { scenario: "catalog" as const, label: "Loading report configuration...", cacheKey: "catalog:form-config", trackRead: true };
  }

  if (/^\/api\/catalog\/[^/]+\/editor$/.test(normalizedPath)) {
    return { scenario: "catalog" as const, label: "Loading report configuration...", cacheKey: normalizedPath, trackRead: true };
  }

  if (normalizedPath === "/api/access-requests") {
    return { scenario: "access" as const, label: "Submitting access request...", cacheKey: "access:current", trackRead: false };
  }

  if (normalizedPath.startsWith("/api/me/agreements/")) {
    return { scenario: "access" as const, label: "Recording agreement acceptance...", cacheKey: "access:current", trackRead: false };
  }

  if (normalizedPath.startsWith("/api/catalog")) {
    return {
      scenario: "catalog" as const,
      label:
        method === "POST"
          ? "Saving report catalog changes..."
          : method === "PUT"
            ? "Updating report catalog..."
            : "Loading report catalog...",
      cacheKey: normalizedPath,
      trackRead: false,
    };
  }

  if (normalizedPath.startsWith("/api/submissions/")) {
    return {
      scenario: normalizedPath.includes("/approvals/") ? ("approval" as const) : ("submission" as const),
      label:
        method === "GET"
          ? "Loading submission data..."
          : normalizedPath.includes("/approvals/")
            ? "Updating approval workflow..."
            : "Updating submission workflow...",
      cacheKey: normalizedPath,
      trackRead: false,
    };
  }

  if (normalizedPath.startsWith("/api/requests/")) {
    return {
      scenario: "requests" as const,
      label: method === "GET" ? "Loading request workspace..." : "Updating request workflow...",
      cacheKey: normalizedPath,
      trackRead: false,
    };
  }

  if (normalizedPath === "/api/approvals/pending") {
    return { scenario: "approval" as const, label: "Loading approval inbox...", cacheKey: "approval:pending", trackRead: false };
  }

  if (normalizedPath.startsWith("/api/email-templates")) {
    return {
      scenario: "admin" as const,
      label: method === "GET" ? "Loading email templates..." : "Updating email templates...",
      cacheKey: "admin:email-templates",
      trackRead: false,
    };
  }

  if (normalizedPath.startsWith("/api/config") || normalizedPath.startsWith("/api/ops")) {
    return {
      scenario: "admin" as const,
      label: method === "GET" ? "Loading admin configuration..." : "Applying admin changes...",
      cacheKey: "admin:config",
      trackRead: false,
    };
  }

  if (normalizedPath.startsWith("/api/analytics")) {
    return {
      scenario: "analytics" as const,
      label: method === "POST" ? "Preparing analytics export..." : "Loading analytics...",
      cacheKey: normalizedPath,
      trackRead: false,
    };
  }

  return null;
}

function inferCacheInvalidationPrefixes(path: string) {
  const normalizedPath = stripQueryString(path);

  if (normalizedPath === "/api/access-requests" || normalizedPath.startsWith("/api/me/agreements/")) {
    return ["access:current", "admin:config"];
  }

  if (normalizedPath.startsWith("/api/catalog")) {
    return ["catalog:", "submission:queue", "dashboard", "admin:config"];
  }

  if (normalizedPath.startsWith("/api/submissions/")) {
    return ["submission:detail:", "submission:queue", "approval:pending", "dashboard", "analytics:summary", "reports:", "audit:"];
  }

  if (normalizedPath.startsWith("/api/requests/")) {
    return ["requests:", "admin:config", "audit:"];
  }

  if (normalizedPath.startsWith("/api/email-templates")) {
    return ["admin:email-templates", "catalog:form-config", "admin:config"];
  }

  if (normalizedPath.startsWith("/api/config") || normalizedPath.startsWith("/api/ops")) {
    return ["admin:config", "access:current", "catalog:form-config", "dashboard", "approval:pending"];
  }

  if (normalizedPath.startsWith("/api/analytics")) {
    return ["analytics:summary", "reports:"];
  }

  return [];
}

function stripQueryString(path: string) {
  return path.split("?", 1)[0] ?? path;
}
