import assert from "node:assert/strict";
import test from "node:test";

import { loadTsModule } from "./loadTsModule.mjs";

const pageWalkthroughLaunchers = await loadTsModule("src/app/features/help-guide/pageWalkthroughLaunchers.ts");

test("route launchers expose the executive summary for primary workspace pages", () => {
  const reportCatalogLauncher = pageWalkthroughLaunchers.getPageWalkthroughLauncher("/report-catalog");
  assert.ok(reportCatalogLauncher);
  assert.equal(reportCatalogLauncher.walkthroughId, "executive-summary-overview");
  assert.equal(reportCatalogLauncher.stepId, "catalog-overview");
  assert.equal(
    reportCatalogLauncher.href,
    "/report-catalog?training=executive-summary-overview&step=catalog-overview",
  );

  const analyticsLauncher = pageWalkthroughLaunchers.getPageWalkthroughLauncher("/analytics");
  assert.ok(analyticsLauncher);
  assert.equal(analyticsLauncher.stepId, "analytics-overview");
});

test("route launchers normalize trailing slashes and support submission detail routes", () => {
  const auditLauncher = pageWalkthroughLaunchers.getPageWalkthroughLauncher("/audit-log/");
  assert.ok(auditLauncher);
  assert.equal(auditLauncher.stepId, "audit-log-overview");

  const submissionLauncher = pageWalkthroughLaunchers.getPageWalkthroughLauncher("/submission/SUB-2026-900");
  assert.ok(submissionLauncher);
  assert.equal(submissionLauncher.stepId, "submission-detail-overview");
});