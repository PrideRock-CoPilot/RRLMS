/**
 * Breadcrumbs: src > app > lib > email-template-rendering > sanitization
 * Purpose: Sanitize text, styles, and URLs before rendering email previews or HTML payloads.
 * Public contract: Exports safe text and URL helpers consumed by email rendering modules.
 */

import type { RenderOptions } from "./types";

const HTTP_PROTOCOLS = new Set(["http:", "https:"]);
const SAFE_RASTER_DATA_PREFIXES = [
  "data:image/png;base64,",
  "data:image/jpeg;base64,",
  "data:image/jpg;base64,",
  "data:image/gif;base64,",
  "data:image/webp;base64,",
];
const PLACEHOLDER_PATTERN = /\{\{[A-Z0-9_]+\}\}/g;
const FULL_PLACEHOLDER_PATTERN = /^\{\{[A-Z0-9_]+\}\}$/;

export function resolveTextValue(value: string, options?: RenderOptions): string {
  return options?.resolveText ? options.resolveText(value) : value;
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function styleString(styleMap: Record<string, string | undefined>): string {
  return Object.entries(styleMap)
    .filter(([, value]) => Boolean(value))
    .map(([key, value]) => `${key}: ${value}`)
    .join("; ");
}

function normalizeUrlCandidate(value: string): string {
  return value.trim();
}

function validateUrlCandidate(
  value: string,
  options: { allowImageDataUri: boolean; allowPlaceholders: boolean },
): string | null {
  const normalized = normalizeUrlCandidate(value);
  if (!normalized) {
    return null;
  }

  const lowered = normalized.toLowerCase();
  if (
    lowered.startsWith("javascript:") ||
    lowered.startsWith("file:") ||
    lowered.startsWith("vbscript:")
  ) {
    return null;
  }

  if (
    options.allowImageDataUri &&
    SAFE_RASTER_DATA_PREFIXES.some((prefix) => lowered.startsWith(prefix))
  ) {
    return normalized;
  }

  const urlToValidate = options.allowPlaceholders
    ? normalized.replace(PLACEHOLDER_PATTERN, "placeholder")
    : normalized;
  if (options.allowPlaceholders && /[{}]/.test(urlToValidate)) {
    return null;
  }
  if (options.allowPlaceholders && FULL_PLACEHOLDER_PATTERN.test(normalized)) {
    return normalized;
  }

  try {
    const parsed = new URL(urlToValidate);
    return HTTP_PROTOCOLS.has(parsed.protocol) ? normalized : null;
  } catch {
    return null;
  }
}

export function getSafeTemplateImageUrl(value: string | undefined | null): string | null {
  return validateUrlCandidate(value ?? "", {
    allowImageDataUri: true,
    allowPlaceholders: false,
  });
}

export function getSafeTemplateButtonUrl(value: string | undefined | null): string | null {
  return validateUrlCandidate(value ?? "", {
    allowImageDataUri: false,
    allowPlaceholders: true,
  });
}
