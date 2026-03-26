/**
 * Breadcrumbs: src > app > lib > download
 * Purpose: Provide the download shared module used across the application.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { ApiRequestError } from "./api";
import { runTrackedActivity } from "./activityStore";

function formatDownloadError(detail: unknown, fallback: string) {
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  return fallback;
}

function extractDownloadFilename(path: string, contentDisposition: string | null) {
  const match = contentDisposition?.match(/filename=\"?([^\";]+)\"?/i);
  if (match?.[1]) {
    return match[1];
  }

  try {
    const url = new URL(path, window.location.origin);
    const lastSegment = url.pathname.split("/").filter(Boolean).at(-1);
    return lastSegment || "download";
  } catch {
    return "download";
  }
}

export async function triggerUrlDownload(path: string) {
  const response = await runTrackedActivity(
    {
      kind: "download",
      scenario: "download",
      label: "Preparing export download...",
      cacheKey: path,
    },
    () =>
      fetch(path, {
        credentials: "same-origin",
      }),
  );

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const payload = await response.json();
      message = formatDownloadError(payload?.detail, message);
    } catch {
      // Keep the default message when the response body is not JSON.
    }
    throw new ApiRequestError(message, response.status);
  }

  const blob = await response.blob();
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = extractDownloadFilename(
    path,
    response.headers.get("Content-Disposition"),
  );
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(objectUrl);
}

export function openExternalUrl(path: string) {
  const normalized = path.trim();
  if (!normalized) {
    throw new Error("The link is empty.");
  }

  let url: URL;
  try {
    url = new URL(normalized);
  } catch {
    throw new Error("Only valid http or https links can be opened.");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only http or https links can be opened.");
  }

  window.open(url.toString(), "_blank", "noopener,noreferrer");
}
