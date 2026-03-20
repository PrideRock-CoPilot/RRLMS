/**
 * Breadcrumbs: tests > e2e > dashboard analytics.spec
 * Purpose: Implement the dashboard analytics.spec module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { test, expect } from "./fixtures/actors";
import { gotoRoute } from "./support/app";

test("renders the seeded dashboard for the active actor", async ({
  createActorPage,
}) => {
  const page = await createActorPage("manager");

  await gotoRoute(page, "/");
  await expect(
    page.getByText(/Sarah Johnson \(MANAGER\)/),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "My Pending Approvals" }).nth(0),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Upcoming Deadlines" }).first(),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Open Inbox" })).toBeVisible();
});

test("creates analytics exports against the live backend", async ({
  createActorPage,
}) => {
  const page = await createActorPage("admin");

  await gotoRoute(page, "/analytics");
  await expect(
    page.getByRole("heading", { name: "Analytics (FR-7)" }),
  ).toBeVisible();

  const exportDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).first().click();
  expect((await exportDownload).suggestedFilename()).toContain(".csv");

  await expect(page.locator("table tbody tr").first()).toContainText("READY");
  await expect(page.getByRole("link", { name: "Download" }).first()).toBeVisible();

  const jobCenterDownload = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download" }).first().click();
  expect((await jobCenterDownload).suggestedFilename()).toContain(".csv");
});
