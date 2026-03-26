/**
 * Breadcrumbs: tests > e2e > support > certification evidence
 * Purpose: Make workflow certification assertions wait for real route readiness and capture raw screenshots for review.
 * Public contract: Exports helpers to wait for shell-aligned route readiness and persist screenshots into a configurable evidence directory.
 */

import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { expect, type Locator, type Page, type TestInfo } from "@playwright/test";

import { waitForSplash } from "./app";

const ROUTE_READY_TIMEOUT_MS = 30_000;
const SCREENSHOT_RUN_ID = new Date().toISOString().replace(/[:.]/g, "-");

export type RouteReviewOptions = {
  headingName?: string;
  headingLocator?: Locator;
  screenshotSlug: string;
  criticalLocators?: Locator[];
  anyVisibleLocators?: Locator[];
};

export async function reviewRoute(
  page: Page,
  testInfo: TestInfo,
  options: RouteReviewOptions,
): Promise<string> {
  await waitForRouteReady(page, options);
  return captureWorkflowScreenshot(page, testInfo, options.screenshotSlug);
}

export async function waitForRouteReady(
  page: Page,
  options: Omit<RouteReviewOptions, "screenshotSlug">,
): Promise<void> {
  const routeLabel = options.headingName ?? "the current route";

  await expect(page.locator("body")).toBeVisible({ timeout: ROUTE_READY_TIMEOUT_MS });
  await waitForSplash(page, 10_000);

  const headingLocator =
    options.headingLocator ??
    (options.headingName
      ? page.getByRole("heading", { name: options.headingName, exact: true }).first()
      : null);

  if (!headingLocator) {
    throw new Error("waitForRouteReady requires either headingName or headingLocator.");
  }

  await expect(headingLocator).toBeVisible({ timeout: ROUTE_READY_TIMEOUT_MS });

  const main = await resolveMainContent(page);

  await waitForGlobalActivityToFinish(page);
  await waitForSkeletonsToClear(main);

  for (const locator of options.criticalLocators ?? []) {
    await expect(locator).toBeVisible({ timeout: ROUTE_READY_TIMEOUT_MS });
  }

  if ((options.anyVisibleLocators ?? []).length > 0) {
    await expect
      .poll(
        async () => {
          for (const locator of options.anyVisibleLocators ?? []) {
            const isVisible = await locator.isVisible().catch(() => false);
            if (isVisible) {
              return true;
            }
          }
          return false;
        },
        {
          timeout: ROUTE_READY_TIMEOUT_MS,
          message: `Expected one of the route evidence locators to become visible for ${routeLabel}.`,
        },
      )
      .toBe(true);
  }

  await waitForGlobalActivityToFinish(page);
  await waitForSkeletonsToClear(main);
}

export async function captureWorkflowScreenshot(
  page: Page,
  testInfo: TestInfo,
  screenshotSlug: string,
): Promise<string> {
  const screenshotDir = process.env.RRLMS_E2E_SCREENSHOT_DIR?.trim()
    ? join(process.env.RRLMS_E2E_SCREENSHOT_DIR.trim(), SCREENSHOT_RUN_ID)
    : join(process.cwd(), "output", "playwright", "workflow-screenshots", SCREENSHOT_RUN_ID);
  mkdirSync(screenshotDir, { recursive: true });

  const screenshotPath = join(screenshotDir, `${screenshotSlug}.png`);
  await page.screenshot({
    path: screenshotPath,
    fullPage: false,
    animations: "disabled",
  });
  await testInfo.attach(`workflow-${screenshotSlug}`, {
    path: screenshotPath,
    contentType: "image/png",
  });
  return screenshotPath;
}

async function resolveMainContent(page: Page): Promise<Locator> {
  const mainById = page.locator("#main-content");
  if ((await mainById.count()) > 0) {
    return mainById;
  }
  return page.getByRole("main");
}

async function waitForGlobalActivityToFinish(page: Page): Promise<void> {
  const indicator = page.getByTestId("global-activity-indicator");
  const isVisible = await indicator.isVisible().catch(() => false);
  if (!isVisible) {
    return;
  }
  await indicator.waitFor({ state: "hidden", timeout: ROUTE_READY_TIMEOUT_MS }).catch(() => {
    // Background refreshes may keep the indicator alive after visible content is ready.
  });
}

async function waitForSkeletonsToClear(main: Locator): Promise<void> {
  const skeletons = main.locator("[data-slot='skeleton']");
  await expect
    .poll(
      async () => skeletons.count(),
      {
        timeout: ROUTE_READY_TIMEOUT_MS,
        message: "Expected route skeletons to clear before continuing.",
      },
    )
    .toBe(0);
}
