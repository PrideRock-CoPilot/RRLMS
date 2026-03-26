/**
 * Breadcrumbs: tests > databricks e2e > smoke > authenticated shell
 * Purpose: Validate the deployed app with a real Databricks session and a browser-visible refresh flow.
 * Public contract: Covers the headed login handoff, route-ready sidebar navigation, screenshot capture, and authenticated refresh behavior in one persistent page.
 */
import { test, expect } from "@playwright/test";

import { acceptPendingAgreementIfPresent } from "../../e2e/support/app";
import {
  captureHostedRouteScreenshot,
  DASHBOARD_ROUTE_REVIEW,
  HOSTED_NAV_ROUTE_REVIEWS,
  waitForHostedRouteReady,
} from "../support/hostedRouteReview";
import {
  escapeRegex,
  finishDatabricksScenario,
  getDatabricksAppReadyTimeoutMs,
  getDatabricksAuthTimeoutMs,
  getDatabricksBaseUrl,
  isDatabricksLoginUrl,
  waitForManualDatabricksLogin,
} from "../support/databricksAuth";

test("uses one hosted shell to sign in, verify route rendering, and refresh like an end user", async ({
  page,
}, testInfo) => {
  test.setTimeout(
    getDatabricksAuthTimeoutMs() + getDatabricksAppReadyTimeoutMs() + 5 * 60_000,
  );

  const baseUrl = getDatabricksBaseUrl();
  const sidebar = page.getByRole("complementary");

  await page.goto("/");
  if (isDatabricksLoginUrl(page.url())) {
    await waitForManualDatabricksLogin(page);
  }

  await acceptPendingAgreementIfPresent(page);
  await waitForHostedRouteReady(page, DASHBOARD_ROUTE_REVIEW);
  await captureHostedRouteScreenshot(page, DASHBOARD_ROUTE_REVIEW, testInfo);

  expect(isDatabricksLoginUrl(page.url())).toBeFalsy();
  await expect(page).toHaveURL(new RegExp(`^${escapeRegex(baseUrl)}`));
  await expect(sidebar).toBeVisible();
  await expect(page.getByTestId("sidebar-account-trigger")).toBeVisible();

  const visitedRoutes: string[] = [];
  for (const route of HOSTED_NAV_ROUTE_REVIEWS) {
    const link = sidebar.getByRole("link", { name: route.linkName, exact: true });
    const isVisible = await link.isVisible().catch(() => false);
    if (!isVisible) {
      continue;
    }

    await link.click();
    await waitForHostedRouteReady(page, route);
    await captureHostedRouteScreenshot(page, route, testInfo);
    visitedRoutes.push(route.linkName);
  }

  expect(visitedRoutes.length).toBeGreaterThan(0);

  await sidebar.getByRole("link", { name: "Dashboard", exact: true }).click();
  await waitForHostedRouteReady(page, DASHBOARD_ROUTE_REVIEW);

  await page.reload({ waitUntil: "domcontentloaded" });
  await waitForHostedRouteReady(page, {
    ...DASHBOARD_ROUTE_REVIEW,
    screenshotSlug: "dashboard-after-refresh",
  });
  await captureHostedRouteScreenshot(
    page,
    {
      ...DASHBOARD_ROUTE_REVIEW,
      screenshotSlug: "dashboard-after-refresh",
    },
    testInfo,
  );

  expect(isDatabricksLoginUrl(page.url())).toBeFalsy();

  await finishDatabricksScenario(page);
});
