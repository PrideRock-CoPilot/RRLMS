#!/usr/bin/env node
/**
 * Breadcrumbs: testing > run certification local
 * Purpose: Produce a non-blocking local certification pack that ties together policy, workflow, and performance evidence.
 * Public contract: Writes a timestamped artifact manifest under output/security-certification/local and exits non-zero when a required lane fails.
 */

import { join } from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";

import {
  buildActorConfig,
  runSuites,
  writeEvidencePack,
} from "./security/runner.mjs";
import {
  createCertificationPackDir,
  runCommandStep,
  startLocalCertificationStack,
  writeJson,
} from "./certification_shared.mjs";

const PYTHON = process.env.RRLMS_PYTHON_COMMAND ?? "python";
const NPX = process.platform === "win32" ? "npx.cmd" : "npx";
const NPM = process.platform === "win32" ? "npm.cmd" : "npm";

const packDir = await createCertificationPackDir("local");
const logsDir = join(packDir, "logs");
const artifacts = [];
const unresolvedManualChecks = [];
const steps = [];

const manifest = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  pack_kind: "local",
  status: "running",
  target_environment: "local",
  pack_dir: packDir,
  steps,
  artifacts,
  unresolved_manual_checks: unresolvedManualChecks,
  notes: [
    "This pack produces technical audit evidence for local deterministic lanes. It does not certify administrative or organizational controls by itself.",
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

  const backendPolicyStep = await runCommandStep({
    name: "Run backend policy regression tests",
    command: PYTHON,
    args: [
      "-m",
      "unittest",
      "backend.tests.test_security_remediation",
      "backend.tests.test_review_links_authz",
      "backend.tests.test_auth_identity",
      "backend.tests.test_authorization_access",
      "-v",
    ],
    logPath: join(logsDir, "backend-policy.log"),
  });
  steps.push(backendPolicyStep);

  const buildStep = await runCommandStep({
    name: "Build frontend bundle for workflow certification",
    command: NPM,
    args: ["run", "build"],
    logPath: join(logsDir, "build.log"),
  });
  steps.push(buildStep);

  const localStack = await startLocalCertificationStack({ packDir });
  try {
    artifacts.push({
      kind: "local-stack-log",
      path: localStack.log_path,
    });
    const securityRun = await runSuites({
      selectedIds: ["all"],
      filters: {
        environment: "local",
        lane: "all",
        evidence_kind: "all",
      },
      cfg: buildActorConfig({ baseUrl: localStack.base_url }),
    });
    const securityEvidence = await writeEvidencePack({
      report: securityRun.report,
      events: securityRun.events,
      outputRoot: join(packDir, "security-runner"),
      label: "local-security",
    });
    steps.push({
      name: "Run shared local security suites",
      status: securityRun.report.summary.fail > 0 ? "failed" : "passed",
      duration_ms: securityRun.report.duration,
      summary: securityRun.report.summary,
      log_path: securityEvidence.event_log_path,
    });
    artifacts.push(
      { kind: "security-summary", path: securityEvidence.summary_path },
      { kind: "security-report-html", path: securityEvidence.report_html_path },
      { kind: "security-manifest", path: securityEvidence.manifest_path },
    );

    if (commandExists("k6")) {
      const loadStep = await runCommandStep({
        name: "Run k6 smoke workload",
        command: "k6",
        args: ["run", "tests/load/rrlms_smoke.js"],
        env: {
          ...process.env,
          RRLMS_BASE_URL: localStack.base_url,
        },
        logPath: join(logsDir, "load-smoke.log"),
      });
      steps.push(loadStep);
    } else {
      unresolvedManualChecks.push(
        "k6 is not installed on this machine. Install k6 and rerun `npm run certify:local` to complete the performance lane.",
      );
      steps.push({
        name: "Run k6 smoke workload",
        status: "skipped",
        duration_ms: 0,
        log_path: join(logsDir, "load-smoke.log"),
        skipped_reason: "k6 executable not found",
      });
    }
  } finally {
    await localStack.stop();
  }

  const workflowStep = await runCommandStep({
    name: "Run workflow Playwright certification specs",
    command: NPX,
    args: [
      "playwright",
      "test",
      "tests/e2e/shell-navigation.spec.ts",
      "tests/e2e/submission-workflow.spec.ts",
      "tests/e2e/admin-config.spec.ts",
      "tests/e2e/audit-approval-history.spec.ts",
    ],
    env: {
      ...process.env,
      RRLMS_E2E_SCREENSHOT_DIR: join(packDir, "workflow-screenshots"),
      RRLMS_PLAYWRIGHT_HTML_REPORT_DIR: join(packDir, "playwright-html-report"),
      RRLMS_PLAYWRIGHT_TEST_RESULTS_DIR: join(packDir, "playwright-test-results"),
    },
    logPath: join(logsDir, "workflow-playwright.log"),
  });
  steps.push(workflowStep);
  artifacts.push(
    {
      kind: "workflow-screenshots",
      path: join(packDir, "workflow-screenshots"),
    },
    {
      kind: "playwright-html-report",
      path: join(packDir, "playwright-html-report"),
    },
    {
      kind: "playwright-test-results",
      path: join(packDir, "playwright-test-results"),
    },
  );

  manifest.status = derivePackStatus(steps);
} catch (error) {
  manifest.status = "failed";
  unresolvedManualChecks.push(`Certification pack aborted: ${error.message}`);
} finally {
  const manifestPath = join(packDir, "artifact-manifest.json");
  await writeJson(manifestPath, manifest);
  console.log(`Local certification pack: ${manifestPath}`);
}

process.exitCode = manifest.status === "failed" ? 1 : 0;

function commandExists(command) {
  const lookupCommand =
    process.platform === "win32" ? ["where", [command]] : ["which", [command]];
  const result = spawnSync(lookupCommand[0], lookupCommand[1], {
    cwd: process.cwd(),
    stdio: "ignore",
    shell: false,
  });
  return result.status === 0;
}

function derivePackStatus(stepResults) {
  if (stepResults.some((step) => step.status === "failed")) {
    return "failed";
  }
  if (stepResults.some((step) => step.status === "skipped")) {
    return "warning";
  }
  return "passed";
}
