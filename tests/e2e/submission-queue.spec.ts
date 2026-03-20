/**
 * Breadcrumbs: tests > e2e > submission queue.spec
 * Purpose: Implement the submission queue.spec module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { test, expect } from "./fixtures/actors";
import { gotoRoute } from "./support/app";

test("filters the submission queue and exports the visible rows", async ({
  createActorPage,
}) => {
  const page = await createActorPage("admin");

  await gotoRoute(page, "/submission-queue");
  await expect(
    page.getByRole("heading", { name: "Submission Queue" }),
  ).toBeVisible();

  await page.getByRole("button", { name: /Filters/ }).click();
  await page.getByTitle("Filter by report").selectOption("RPT-001");
  await page.getByTitle("Filter by payor").selectOption("Medicaid");
  await page.getByRole("button", { name: "Needs Approval" }).click();

  await expect(
    page
      .locator('[data-testid^="submission-queue-row-"]')
      .filter({ hasText: "Monthly Enrollment Report" })
      .first(),
  ).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export" }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe("rrlms-submission-queue.csv");
});
