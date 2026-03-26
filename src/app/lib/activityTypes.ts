/**
 * Breadcrumbs: src > app > lib > activity types
 * Purpose: Define the shared activity-tracking contracts used by loading, refresh, and mutation flows.
 * Public contract: Exports activity kinds, scenarios, and operation metadata used by the frontend shell and request helpers.
 */

export type ActivityKind =
  | "page-load"
  | "refresh"
  | "mutation"
  | "download"
  | "startup";

export type ActivityScenario =
  | "startup"
  | "access"
  | "dashboard"
  | "catalog"
  | "submission"
  | "approval"
  | "analytics"
  | "requests"
  | "admin"
  | "download"
  | "genie";

export type ActivityMetadata = {
  kind: ActivityKind;
  scenario: ActivityScenario;
  label: string;
  cacheKey?: string;
  staleVisible?: boolean;
};

export type ActivityOperation = ActivityMetadata & {
  id: string;
  startedAt: number;
};

export type ActivitySnapshot = {
  operations: ActivityOperation[];
  latest: ActivityOperation | null;
  hasVisibleRefresh: boolean;
};

export type ActivityNarrative = {
  quote: string;
};
