#!/usr/bin/env node
/**
 * Breadcrumbs: testing > run certification hosted
 * Purpose: Produce a hosted Databricks certification pack that captures real-auth workflow evidence plus optional slow-log summaries.
 * Public contract: Writes a timestamped artifact manifest under output/security-certification/hosted and exits non-zero when hosted workflow evidence fails.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

import { createCertificationPackDir, runCommandStep, writeJson } from "./certification_shared.mjs";

const PYTHON = process.env.RRLMS_PYTHON_COMMAND ?? "python";
const NPX = process.platform === "win32" ? "npx.cmd" : "npx";

const baseUrl = process.env.RRLMS_E2E_BASE_URL?.trim();
if (!baseUrl) {
  console.error("RRLMS_E2E_BASE_URL is required for the hosted certification pack.");
  process.exit(1);
}

const packDir = await createCertificationPackDir("hosted");
const logsDir = join(packDir, "logs");
const steps = [];
const artifacts = [];
const unresolvedManualChecks = [];

const manifest = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  pack_kind: "hosted",
  status: "running",
  target_environment: "hosted",
  base_url: baseUrl,
  pack_dir: packDir,
  steps,
  artifacts,
  unresolved_manual_checks: unresolvedManualChecks,
  notes: [
    "Hosted certification uses the real Databricks sign-in flow and browser-visible route evidence. It intentionally does not spoof forwarded-header identities.",
  ],
};

try {
  const threatStep = await runCommandStep({
    name: "Generate security threat model",
    command: PYTHON,
    args: ["scripts/generate_security_threat_model.py"],
    logPath: join(logsDir, "threat-model.log"),
  });
  steps.push(threatStep);
  artifacts.push({
    kind: "threat-model",
    path: join(process.cwd(), "docs", "security", "repo-threat-model.md"),
  });

  const ownershipStep = await runCommandStep({
    name: "Generate security ownership map",
    command: PYTHON,
    args: ["scripts/generate_security_ownership_map.py"],
    logPath: join(logsDir, "ownership-map.log"),
  });
  steps.push(ownershipStep);
  artifacts.push({
    kind: "ownership-map",
    path: join(process.cwd(), "docs", "security", "security-ownership-map.md"),
  });

  const hostedPlaywrightStep = await runCommandStep({
    name: "Run hosted Databricks Playwright certification",
    command: NPX,
    args: ["playwright", "test", "--config", "playwright.databricks.config.ts"],
    env: {
      ...process.env,
      RRLMS_E2E_BASE_URL: baseUrl,
      RRLMS_E2E_SCREENSHOT_DIR: join(packDir, "hosted-screenshots"),
      RRLMS_DATABRICKS_HTML_REPORT_DIR: join(packDir, "playwright-html-report"),
      RRLMS_DATABRICKS_TEST_RESULTS_DIR: join(packDir, "playwright-test-results"),
    },
    logPath: join(logsDir, "hosted-playwright.log"),
  });
  steps.push(hostedPlaywrightStep);
  artifacts.push(
    { kind: "hosted-screenshots", path: join(packDir, "hosted-screenshots") },
    { kind: "playwright-html-report", path: join(packDir, "playwright-html-report") },
    { kind: "playwright-test-results", path: join(packDir, "playwright-test-results") },
  );

  const slowLogFile = process.env.RRLMS_DATABRICKS_LOG_FILE?.trim();
  if (slowLogFile && existsSync(slowLogFile)) {
    const hotspotStep = await runCommandStep({
      name: "Summarize Databricks slow logs",
      command: PYTHON,
      args: [
        "scripts/summarize_slow_logs.py",
        "--input",
        slowLogFile,
        "--output-dir",
        join(packDir, "slow-log-summary"),
      ],
      logPath: join(logsDir, "slow-log-summary.log"),
    });
    steps.push(hotspotStep);
    artifacts.push({
      kind: "slow-log-summary",
      path: join(packDir, "slow-log-summary"),
    });
  } else {
    unresolvedManualChecks.push(
      "Set RRLMS_DATABRICKS_LOG_FILE to a downloaded Databricks app log file before rerunning the hosted certification pack if slow-response analysis is required.",
    );
    steps.push({
      name: "Summarize Databricks slow logs",
      status: "skipped",
      duration_ms: 0,
      log_path: join(logsDir, "slow-log-summary.log"),
      skipped_reason: "RRLMS_DATABRICKS_LOG_FILE not set or file missing",
    });
  }

  manifest.status = derivePackStatus(steps);
} catch (error) {
  manifest.status = "failed";
  unresolvedManualChecks.push(`Hosted certification pack aborted: ${error.message}`);
} finally {
  const manifestPath = join(packDir, "artifact-manifest.json");
  await writeJson(manifestPath, manifest);
  console.log(`Hosted certification pack: ${manifestPath}`);
}

process.exitCode = manifest.status === "failed" ? 1 : 0;

function derivePackStatus(stepResults) {
  if (stepResults.some((step) => step.status === "failed")) {
    return "failed";
  }
  if (stepResults.some((step) => step.status === "skipped")) {
    return "warning";
  }
  return "passed";
}
