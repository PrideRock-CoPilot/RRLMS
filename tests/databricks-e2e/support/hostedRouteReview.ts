/**
 * Breadcrumbs: tests > databricks e2e > support > hosted route review
 * Purpose: Keep hosted Databricks route-ready assertions and screenshot capture out of the smoke spec.
 * Public contract: Exports route definitions plus helpers that wait for real page content before screenshots or further clicks.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { expect, type Locator, type Page, type TestInfo } from "@playwright/test";

import { waitForDatabricksAppReady } from "./databricksAuth";

const ROUTE_READY_TIMEOUT_MS = 45_000;
const SCREENSHOT_RUN_ID = new Date().toISOString().replace(/[:.]/g, "-");

export type HostedRouteReview = {
  linkName: string;
  headingName: string;
  screenshotSlug: string;
  waitForContent: (page: Page) => Promise<void>;
};

export const DASHBOARD_ROUTE_REVIEW: HostedRouteReview = {
  linkName: "Dashboard",
  headingName: "Dashboard",
  screenshotSlug: "dashboard",
  waitForContent: async (page) => {
    const main = getMainContent(page);
    await expect(
      main.getByRole("heading", { name: "My Pending Approvals", exact: true }).first(),
    ).toBeVisible({
      timeout: ROUTE_READY_TIMEOUT_MS,
    });
    await expect(
      main.getByRole("heading", { name: "Upcoming Deadlines", exact: true }).first(),
    ).toBeVisible({
      timeout: ROUTE_READY_TIMEOUT_MS,
    });
    await expect(main.getByText("Workload by State", { exact: true })).toBeVisible({
      timeout: ROUTE_READY_TIMEOUT_MS,
    });
    await expect(main.getByText("Task Backlog by State", { exact: true })).toBeVisible({
      timeout: ROUTE_READY_TIMEOUT_MS,
    });
  },
};

export const HOSTED_NAV_ROUTE_REVIEWS: HostedRouteReview[] = [
  {
    linkName: "Report Catalog",
    headingName: "Report Catalog",
    screenshotSlug: "report-catalog",
    waitForContent: async (page) => {
      const main = getMainContent(page);
      await expect(
        main.getByPlaceholder("Search by report, ID, payor, state, or regulatory body..."),
      ).toBeVisible({ timeout: ROUTE_READY_TIMEOUT_MS });
      await expect(main.getByText("Total Reports", { exact: true })).toBeVisible({
        timeout: ROUTE_READY_TIMEOUT_MS,
      });
      await waitForAnyVisible(
        [
          main.locator("[data-testid^='catalog-report-row-']").first(),
          main.getByText("No report definitions found.", { exact: true }),
        ],
        "catalog data rows or the empty-state message",
      );
    },
  },
  {
    linkName: "Submission Queue",
    headingName: "Submission Queue",
    screenshotSlug: "submission-queue",
    waitForContent: async (page) => {
      const main = getMainContent(page);
      await expect(
        main.getByPlaceholder("Search by submission, report, owner, or current step..."),
      ).toBeVisible({ timeout: ROUTE_READY_TIMEOUT_MS });
      await expect(main.getByRole("button", { name: "Export", exact: true })).toBeVisible({
        timeout: ROUTE_READY_TIMEOUT_MS,
      });
      await waitForAnyVisible(
        [
          main.locator("[data-testid^='submission-queue-row-']").first(),
          main.getByText("No submissions found. Try adjusting your filters.", { exact: true }),
        ],
        "submission queue rows or the empty-state message",
      );
    },
  },
  {
    linkName: "Approval Inbox",
    headingName: "Approval Inbox",
    screenshotSlug: "approval-inbox",
    waitForContent: async (page) => {
      const main = getMainContent(page);
      await expect(
        main.getByPlaceholder("Search by submission, report, step, or approver..."),
      ).toBeVisible({ timeout: ROUTE_READY_TIMEOUT_MS });
      await expect(main.getByText("Pending Approvals", { exact: true })).toBeVisible({
        timeout: ROUTE_READY_TIMEOUT_MS,
      });
      await waitForAnyVisible(
        [
          main.locator("table tbody tr").first(),
          main.getByText("No current approval steps matched this view.", { exact: true }),
        ],
        "approval inbox rows or the empty-state message",
      );
    },
  },
  {
    linkName: "Approval History",
    headingName: "Approval History",
    screenshotSlug: "approval-history",
    waitForContent: async (page) => {
      const main = getMainContent(page);
      await expect(
        main.getByPlaceholder("Search by submission, report, or approver..."),
      ).toBeVisible({ timeout: ROUTE_READY_TIMEOUT_MS });
      await expect(main.getByRole("button", { name: "Export", exact: true })).toBeVisible({
        timeout: ROUTE_READY_TIMEOUT_MS,
      });
      await expect(main.getByText(/Showing \d+ of \d+ approval records/i)).toBeVisible({
        timeout: ROUTE_READY_TIMEOUT_MS,
      });
    },
  },
  {
    linkName: "System Configuration",
    headingName: "Admin Configuration",
    screenshotSlug: "admin-configuration",
    waitForContent: async (page) => {
      const main = getMainContent(page);
      await expect(
        main.getByText(/Databricks-managed identity is the authentication source/i),
      ).toBeVisible({ timeout: ROUTE_READY_TIMEOUT_MS });
      await expect(
        main.getByRole("button", { name: "Dropdown Values", exact: true }),
      ).toBeVisible({ timeout: ROUTE_READY_TIMEOUT_MS });
      await expect(
        main.getByRole("button", { name: "Access Control", exact: true }),
      ).toBeVisible({ timeout: ROUTE_READY_TIMEOUT_MS });
    },
  },
];

export async function waitForHostedRouteReady(
  page: Page,
  route: HostedRouteReview,
): Promise<void> {
  const main = getMainContent(page);

  await waitForDatabricksAppReady(page);
  await expect(
    main.getByRole("heading", { name: route.headingName, exact: true }),
  ).toBeVisible({ timeout: ROUTE_READY_TIMEOUT_MS });
  await waitForGlobalActivityToFinish(page);
  await waitForSkeletonsToClear(main);
  await route.waitForContent(page);
  await waitForGlobalActivityToFinish(page);
  await waitForSkeletonsToClear(main);
}

export async function captureHostedRouteScreenshot(
  page: Page,
  route: HostedRouteReview,
  testInfo: TestInfo,
): Promise<string> {
  const screenshotDir = process.env.RRLMS_E2E_SCREENSHOT_DIR?.trim()
    ? join(process.env.RRLMS_E2E_SCREENSHOT_DIR.trim(), SCREENSHOT_RUN_ID)
    : join(
        process.cwd(),
        "output",
        "playwright",
        "databricks",
        "screenshots",
        SCREENSHOT_RUN_ID,
      );
  mkdirSync(screenshotDir, { recursive: true });

  const screenshotPath = join(screenshotDir, `${route.screenshotSlug}.png`);
  await page.screenshot({
    path: screenshotPath,
    fullPage: false,
    animations: "disabled",
  });

  await testInfo.attach(`review-${route.screenshotSlug}`, {
    path: screenshotPath,
    contentType: "image/png",
  });
  console.log(`[playwright] Saved review screenshot: ${screenshotPath}`);
  return screenshotPath;
}

function getMainContent(page: Page): Locator {
  return page.locator("#main-content");
}

async function waitForGlobalActivityToFinish(page: Page): Promise<void> {
  const indicator = page.getByTestId("global-activity-indicator");
  const isVisible = await indicator.isVisible().catch(() => false);

  if (!isVisible) {
    return;
  }

  await indicator.waitFor({ state: "hidden", timeout: ROUTE_READY_TIMEOUT_MS }).catch(() => {
    // Some pages may keep a background refresh alive after the visible content is ready.
  });
}

async function waitForSkeletonsToClear(main: Locator): Promise<void> {
  const skeletons = main.locator("[data-slot='skeleton']");
  await expect
    .poll(async () => skeletons.count(), {
      timeout: ROUTE_READY_TIMEOUT_MS,
      message: "Expected route skeletons to clear before continuing.",
    })
    .toBe(0);
}

async function waitForAnyVisible(
  locators: Locator[],
  description: string,
): Promise<void> {
  await expect
    .poll(
      async () => {
        for (const locator of locators) {
          const isVisible = await locator.isVisible().catch(() => false);
          if (isVisible) {
            return true;
          }
        }
        return false;
      },
      {
        timeout: ROUTE_READY_TIMEOUT_MS,
        message: `Expected ${description} to become visible.`,
      },
    )
    .toBe(true);
}
