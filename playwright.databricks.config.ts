/**
 * Breadcrumbs: playwright databricks config
 * Purpose: Run a headed Playwright smoke suite against the deployed Databricks app with a real user session.
 * Public contract: Exports the remote Playwright configuration used by the Databricks-authenticated smoke scripts.
 */
import { defineConfig } from "@playwright/test";

import { getDatabricksBaseUrl } from "./tests/databricks-e2e/support/databricksAuth";

const baseURL = getDatabricksBaseUrl();
const htmlReportDir =
  process.env.RRLMS_DATABRICKS_HTML_REPORT_DIR ??
  "output/playwright/databricks/html-report";
const testResultsDir =
  process.env.RRLMS_DATABRICKS_TEST_RESULTS_DIR ??
  "output/playwright/databricks/test-results";

export default defineConfig({
  testDir: "./tests/databricks-e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 120_000,
  expect: {
    timeout: 15_000,
  },
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: htmlReportDir }],
  ],
  outputDir: testResultsDir,
  use: {
    baseURL,
    browserName: "chromium",
    headless: false,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    viewport: {
      width: 1440,
      height: 1080,
    },
  },
  projects: [
    {
      name: "chromium",
    },
  ],
});
