/**
 * Breadcrumbs: src > app > lib > rrlms api > shared
 * Purpose: Provide shared helpers for the split RRLMS frontend API modules.
 * Public contract: Exports JsonRecord and shared URL helper functions used by the API client modules.
 */

export type JsonRecord = Record<string, unknown>;

export function buildQuerySuffix(query?: URLSearchParams): string {
  return query && query.toString() ? `?${query.toString()}` : "";
}

export function buildExportPath(
  basePath: string,
  query?: URLSearchParams,
  format?: "csv" | "xlsx" | "pdf",
): string {
  const params = new URLSearchParams(query);
  if (format) {
    params.set("format", format);
  }
  return `${basePath}?${params.toString()}`;
}
