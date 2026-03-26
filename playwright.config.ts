/**
 * Breadcrumbs: playwright.config
 * Purpose: Implement the playwright.config module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { defineConfig } from "@playwright/test";

const baseURL = process.env.RRLMS_E2E_BASE_URL ?? "http://127.0.0.1:3101";
const htmlReportDir =
  process.env.RRLMS_PLAYWRIGHT_HTML_REPORT_DIR ?? "output/playwright/html-report";
const testResultsDir =
  process.env.RRLMS_PLAYWRIGHT_TEST_RESULTS_DIR ?? "output/playwright/test-results";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: htmlReportDir }]],
  outputDir: testResultsDir,
  use: {
    baseURL,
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
      use: {
        browserName: "chromium",
      },
    },
  ],
  webServer: {
    command: "node ./scripts/e2e/start-stack.mjs",
    url: `${baseURL}/api/health`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
