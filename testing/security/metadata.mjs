/**
 * Breadcrumbs: testing > security > metadata
 * Purpose: Centralize suite and test metadata used by the security runner, GUI, and certification packs.
 * Public contract: Exports helpers that attach environment, lane, evidence-kind, and prerequisite metadata to loaded suite modules.
 */

const SUITE_METADATA = {
  "01-auth-authz": {
    environment: "local",
    lane: "policy",
    evidence_kind: "http-response",
    prerequisites: [
      "Run against the seeded local stack or a similarly seeded non-production environment with forwarded-header auth enabled.",
    ],
    tests: {
      "AUTH-011": {
        environment: "both",
        lane: "edge",
        evidence_kind: "connectivity-baseline",
      },
    },
  },
  "02-api-headers": {
    environment: "both",
    lane: "edge",
    evidence_kind: "response-header",
    prerequisites: [
      "Prefer the hosted Databricks URL for transport and browser-header evidence.",
    ],
  },
  "03-access-control": {
    environment: "local",
    lane: "policy",
    evidence_kind: "authz-matrix",
    prerequisites: [
      "Requires seeded local role assignments for admin, manager, analyst, and compliance actors.",
    ],
  },
  "04-input-validation": {
    environment: "local",
    lane: "policy",
    evidence_kind: "validation-response",
    prerequisites: [
      "Run only against disposable environments because the suite submits hostile payloads by design.",
    ],
  },
  "05-data-protection": {
    environment: "local",
    lane: "policy",
    evidence_kind: "response-shape",
    prerequisites: [
      "Use a seeded test dataset so response-minimization checks have stable fixtures.",
    ],
  },
  "06-audit-logging": {
    environment: "local",
    lane: "policy",
    evidence_kind: "audit-trail",
    prerequisites: [
      "Run against a writable local stack so admin mutations can produce audit evidence.",
    ],
  },
  "07-session-security": {
    environment: "both",
    lane: "edge",
    evidence_kind: "session-boundary",
    prerequisites: [
      "Cookie and URL-token checks are most valuable against the deployed Databricks shell.",
    ],
  },
  "08-error-handling": {
    environment: "both",
    lane: "edge",
    evidence_kind: "error-surface",
    prerequisites: [
      "Safe to run against local and hosted environments because the suite validates failure-path disclosure only.",
    ],
  },
  "09-transport-security": {
    environment: "both",
    lane: "edge",
    evidence_kind: "transport-header",
    prerequisites: [
      "Hosted Databricks evidence is preferred for HTTPS redirect and HSTS validation.",
    ],
  },
  "10-dependency-audit": {
    environment: "local",
    lane: "dependency",
    evidence_kind: "dependency-report",
    prerequisites: [
      "Requires local access to the repository lockfiles and Python requirements.",
    ],
  },
};

function normalizePrerequisites(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    return [value.trim()];
  }
  return [];
}

function mergeMetadata(baseMetadata, overrideMetadata) {
  return {
    environment: overrideMetadata.environment ?? baseMetadata.environment ?? "local",
    lane: overrideMetadata.lane ?? baseMetadata.lane ?? "policy",
    evidence_kind:
      overrideMetadata.evidence_kind ?? baseMetadata.evidence_kind ?? "http-response",
    prerequisites: normalizePrerequisites(
      overrideMetadata.prerequisites ?? baseMetadata.prerequisites,
    ),
  };
}

export function applySuiteMetadata(suite) {
  const suiteMetadata = SUITE_METADATA[suite.id] ?? {};
  const mergedSuiteMetadata = mergeMetadata({}, suiteMetadata);

  return {
    ...suite,
    ...mergedSuiteMetadata,
    tests: (suite.tests ?? []).map((testDefinition) => {
      const testMetadata = suiteMetadata.tests?.[testDefinition.id] ?? {};
      const mergedTestMetadata = mergeMetadata(mergedSuiteMetadata, testMetadata);
      return {
        ...testDefinition,
        ...mergedTestMetadata,
      };
    }),
  };
}

export function environmentMatches(value, filterValue) {
  if (!filterValue || filterValue === "all") {
    return true;
  }
  return value === filterValue || value === "both";
}

export function valueMatches(value, filterValue) {
  if (!filterValue || filterValue === "all") {
    return true;
  }
  return value === filterValue;
}

export function testMatchesFilters(testDefinition, filters = {}) {
  return (
    environmentMatches(testDefinition.environment, filters.environment) &&
    valueMatches(testDefinition.lane, filters.lane) &&
    valueMatches(testDefinition.evidence_kind, filters.evidence_kind)
  );
}

export function filterSuitesForRun(loadedSuites, filters = {}) {
  const selectedIds = filters.selectedIds ?? ["all"];
  const selectAll = selectedIds.includes("all");

  return loadedSuites
    .filter((suite) => selectAll || selectedIds.includes(suite.id))
    .map((suite) => ({
      ...suite,
      tests: suite.tests.filter((testDefinition) =>
        testMatchesFilters(testDefinition, filters),
      ),
    }))
    .filter((suite) => suite.tests.length > 0);
}

export function listSuiteMetadata() {
  return structuredClone(SUITE_METADATA);
}
