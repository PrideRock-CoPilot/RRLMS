/**
 * Breadcrumbs: testing > security > runner
 * Purpose: Provide the shared suite-loading, filtering, execution, and evidence-pack logic for the security GUI and CLI.
 * Public contract: Exports helpers to list suites, build actor config, execute filtered runs, and persist standardized evidence packs.
 */

import fs from "node:fs";
import { promises as fsPromises } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { applySuiteMetadata, filterSuitesForRun } from "./metadata.mjs";
import { renderSecurityReportHtml } from "./report-html.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SUITES_DIR = join(__dirname, "suites");
const DEFAULT_EVIDENCE_ROOT = join(
  __dirname,
  "..",
  "..",
  "output",
  "security-certification",
  "security-runner",
);

export async function loadSuites() {
  const files = fs
    .readdirSync(SUITES_DIR)
    .filter((fileName) => fileName.match(/^\d{2}-.*\.mjs$/) && !fileName.startsWith("_"))
    .sort();

  const suites = [];
  for (const fileName of files) {
    const modulePath = pathToFileURL(join(SUITES_DIR, fileName)).href;
    const importedModule = await import(modulePath);
    if (importedModule.default) {
      suites.push(applySuiteMetadata(importedModule.default));
    }
  }

  return suites;
}

export function buildActorConfig(body = {}) {
  const baseUrl = (body.baseUrl || "http://localhost:3001").replace(/\/$/, "");
  const adminEmail = body.adminEmail || "admin-1@rrlms.local";
  const managerEmail = body.managerEmail || "sarah.johnson@rrlms.local";
  const analystEmail = body.analystEmail || "mike.chen@rrlms.local";
  const complianceEmail = body.complianceEmail || "emily.davis@rrlms.local";
  const adminToken = body.adminToken || "rrlms-e2e-admin-token";
  const managerToken = body.managerToken || "rrlms-e2e-manager-token";
  const analystToken = body.analystToken || "rrlms-e2e-analyst-token";
  const complianceToken = body.complianceToken || "rrlms-e2e-compliance-token";

  function makeHeaders(email, token, name) {
    return {
      "x-forwarded-email": email,
      "x-forwarded-user": email,
      "x-forwarded-preferred-username": name,
      "x-forwarded-access-token": token,
    };
  }

  return {
    baseUrl,
    repoRoot: join(__dirname, "..", ".."),
    actors: {
      admin: { email: adminEmail, token: adminToken },
      manager: { email: managerEmail, token: managerToken },
      analyst: { email: analystEmail, token: analystToken },
      compliance: { email: complianceEmail, token: complianceToken },
    },
    headers: {
      admin: makeHeaders(adminEmail, adminToken, "Admin User"),
      manager: makeHeaders(managerEmail, managerToken, "Manager User"),
      analyst: makeHeaders(analystEmail, analystToken, "Analyst User"),
      compliance: makeHeaders(complianceEmail, complianceToken, "Compliance User"),
      anonymous: {},
    },
  };
}

export async function runSuites({
  selectedIds = ["all"],
  filters = {},
  cfg,
  onEvent = () => {},
  shouldAbort = () => false,
} = {}) {
  const loadedSuites = await loadSuites();
  const suitesToRun = filterSuitesForRun(loadedSuites, {
    selectedIds,
    environment: filters.environment ?? "all",
    lane: filters.lane ?? "all",
    evidence_kind: filters.evidence_kind ?? "all",
  });
  const events = [];
  const runStart = Date.now();
  const allResults = [];
  const suiteSummaries = [];

  emitEvent(events, onEvent, "run_start", {
    total: suitesToRun.reduce((count, suite) => count + suite.tests.length, 0),
    suites: suitesToRun.map((suite) => ({
      id: suite.id,
      name: suite.name,
      testCount: suite.tests.length,
      environment: suite.environment,
      lane: suite.lane,
      evidence_kind: suite.evidence_kind,
      prerequisites: suite.prerequisites,
    })),
  });

  for (const suite of suitesToRun) {
    if (shouldAbort()) {
      break;
    }

    emitEvent(events, onEvent, "suite_start", {
      suiteId: suite.id,
      name: suite.name,
      testCount: suite.tests.length,
      environment: suite.environment,
      lane: suite.lane,
      evidence_kind: suite.evidence_kind,
      prerequisites: suite.prerequisites,
    });

    const suiteResults = [];

    for (const testDefinition of suite.tests) {
      if (shouldAbort()) {
        break;
      }

      emitEvent(events, onEvent, "test_start", {
        suiteId: suite.id,
        testId: testDefinition.id,
        name: testDefinition.name,
        severity: testDefinition.severity,
        environment: testDefinition.environment,
        lane: testDefinition.lane,
        evidence_kind: testDefinition.evidence_kind,
      });

      const testStart = Date.now();
      let rawResult;
      try {
        rawResult = await testDefinition.run(cfg);
      } catch (error) {
        rawResult = {
          pass: false,
          warning: false,
          message: `Test threw an exception: ${error.message}`,
          evidence: error.stack?.slice(0, 800) ?? null,
          remediation:
            "Review the test implementation and ensure the target server is reachable from the current environment.",
        };
      }

      const resultRecord = {
        suiteId: suite.id,
        suiteName: suite.name,
        testId: testDefinition.id,
        name: testDefinition.name,
        severity: testDefinition.severity,
        frameworks: testDefinition.frameworks ?? [],
        description: testDefinition.description,
        remediation: rawResult.remediation ?? testDefinition.remediation ?? null,
        pass: rawResult.pass,
        warning: rawResult.warning ?? false,
        skipped: rawResult.skipped ?? false,
        message: rawResult.message,
        evidence: rawResult.evidence ?? null,
        elapsed: Date.now() - testStart,
        environment: testDefinition.environment,
        lane: testDefinition.lane,
        evidence_kind: testDefinition.evidence_kind,
        prerequisites: testDefinition.prerequisites,
      };

      suiteResults.push(resultRecord);
      allResults.push(resultRecord);
      emitEvent(events, onEvent, "test_result", resultRecord);
    }

    const suiteSummary = summarizeResults(suiteResults);
    suiteSummaries.push({
      suiteId: suite.id,
      name: suite.name,
      ...suiteSummary,
    });

    emitEvent(events, onEvent, "suite_complete", {
      suiteId: suite.id,
      name: suite.name,
      ...suiteSummary,
    });
  }

  const summary = summarizeResults(allResults);
  const report = {
    timestamp: new Date().toISOString(),
    baseUrl: cfg.baseUrl,
    duration: Date.now() - runStart,
    summary,
    frameworks: buildFrameworkRollup(allResults),
    results: allResults,
    suites: suiteSummaries,
    selected_suites: selectedIds,
    filters: {
      environment: filters.environment ?? "all",
      lane: filters.lane ?? "all",
      evidence_kind: filters.evidence_kind ?? "all",
    },
    target_environment: filters.environment ?? "all",
    aborted: shouldAbort(),
  };

  emitEvent(events, onEvent, "run_complete", {
    summary: report.summary,
    frameworks: report.frameworks,
    duration: report.duration,
    aborted: report.aborted,
  });

  return { report, events, suites: suitesToRun };
}

export async function writeEvidencePack({
  report,
  events,
  outputRoot = DEFAULT_EVIDENCE_ROOT,
  label = "security-runner",
  unresolvedManualChecks = [],
} = {}) {
  const runId = buildRunId(report.timestamp, label);
  const packDir = join(outputRoot, runId);

  await fsPromises.mkdir(packDir, { recursive: true });

  const summaryPath = join(packDir, "summary.json");
  const eventLogPath = join(packDir, "events.ndjson");
  const reportHtmlPath = join(packDir, "report.html");
  const manifestPath = join(packDir, "artifact-manifest.json");

  const artifactManifest = {
    schema_version: 1,
    generated_at: new Date().toISOString(),
    run_type: "security_runner",
    status: deriveRunStatus(report.summary),
    target: {
      base_url: report.baseUrl,
      environment: report.target_environment,
      selected_suites: report.selected_suites,
      filters: report.filters,
    },
    summary: report.summary,
    unresolved_manual_checks: unresolvedManualChecks,
    artifacts: [
      { kind: "summary", path: summaryPath },
      { kind: "event-log", path: eventLogPath },
      { kind: "html-report", path: reportHtmlPath },
      { kind: "artifact-manifest", path: manifestPath },
    ],
  };

  await fsPromises.writeFile(summaryPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  await fsPromises.writeFile(
    eventLogPath,
    `${events.map((event) => JSON.stringify(event)).join("\n")}\n`,
    "utf8",
  );
  await fsPromises.writeFile(
    reportHtmlPath,
    renderSecurityReportHtml(report, artifactManifest),
    "utf8",
  );
  await fsPromises.writeFile(
    manifestPath,
    `${JSON.stringify(artifactManifest, null, 2)}\n`,
    "utf8",
  );

  return {
    pack_dir: packDir,
    summary_path: summaryPath,
    event_log_path: eventLogPath,
    report_html_path: reportHtmlPath,
    manifest_path: manifestPath,
    relative_pack_dir: relative(process.cwd(), packDir),
    artifact_manifest: artifactManifest,
  };
}

function emitEvent(events, onEvent, type, payload) {
  const eventRecord = {
    type,
    timestamp: new Date().toISOString(),
    ...payload,
  };
  events.push(eventRecord);
  onEvent(eventRecord);
}

function summarizeResults(results) {
  return {
    pass: results.filter((result) => result.pass && !result.warning && !result.skipped).length,
    warn: results.filter((result) => result.warning).length,
    fail: results.filter((result) => !result.pass && !result.skipped).length,
    skipped: results.filter((result) => result.skipped).length,
    total: results.length,
  };
}

function buildFrameworkRollup(results) {
  const frameworkMap = {};
  for (const result of results) {
    for (const frameworkValue of result.frameworks ?? []) {
      const frameworkName = normalizeFrameworkName(frameworkValue);
      if (!frameworkMap[frameworkName]) {
        frameworkMap[frameworkName] = { pass: 0, fail: 0, warn: 0, total: 0 };
      }
      frameworkMap[frameworkName].total += 1;
      if (!result.pass) {
        frameworkMap[frameworkName].fail += 1;
      } else if (result.warning) {
        frameworkMap[frameworkName].warn += 1;
      } else {
        frameworkMap[frameworkName].pass += 1;
      }
    }
  }
  return frameworkMap;
}

function normalizeFrameworkName(frameworkValue) {
  const value = String(frameworkValue ?? "").trim();
  if (value.toUpperCase().startsWith("HIPAA")) {
    return "HIPAA";
  }
  if (value.toUpperCase().startsWith("SOC 2")) {
    return "SOC2";
  }
  if (value.toUpperCase().startsWith("OWASP")) {
    return "OWASP";
  }
  if (value.toUpperCase().startsWith("NIST")) {
    return "NIST";
  }
  if (value.toUpperCase().startsWith("GDPR")) {
    return "GDPR";
  }
  if (value.toUpperCase().startsWith("PCI")) {
    return "PCI DSS";
  }
  return value || "UNMAPPED";
}

function buildRunId(timestamp, label) {
  const safeLabel = String(label ?? "security-runner")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const safeTimestamp = String(timestamp ?? new Date().toISOString()).replace(/[:.]/g, "-");
  return `${safeTimestamp}-${safeLabel}`;
}

function deriveRunStatus(summary) {
  if (summary.fail > 0) {
    return "failed";
  }
  if (summary.warn > 0) {
    return "warning";
  }
  return "passed";
}
