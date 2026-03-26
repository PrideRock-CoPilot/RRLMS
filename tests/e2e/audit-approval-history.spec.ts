/**
 * Breadcrumbs: tests > e2e > audit approval history.spec
 * Purpose: Implement the audit approval history.spec module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { test, expect } from "./fixtures/actors";
import { gotoRoute } from "./support/app";
import { reviewRoute, waitForRouteReady } from "./support/certificationEvidence";

test("filters audit log results and approval history", async ({
  createActorPage,
}, testInfo) => {
  const page = await createActorPage("admin");

  await gotoRoute(page, "/analytics");
  await waitForRouteReady(page, {
    headingName: "Analytics (FR-7)",
  });
  await page.locator("button:has-text('Export CSV')").first().click();
  await expect(page.locator("table tbody tr").first()).toContainText("READY");

  await gotoRoute(page, "/audit-log");
  await reviewRoute(page, testInfo, {
    headingName: "Audit Log",
    screenshotSlug: "audit-log",
    criticalLocators: [page.getByText("Total Events").first()],
  });
  await expect(page.getByText("Total Events")).toBeVisible();
  await page.locator("select").first().selectOption("export_job");
  await page.locator('input[type="text"]').fill("admin-1@rrlms.local");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.locator("table tbody tr").first()).toContainText("export_job");

  const csvDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  expect((await csvDownload).suggestedFilename()).toBe("rrlms-audit-log.csv");

  const xlsxDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export XLSX" }).click();
  expect((await xlsxDownload).suggestedFilename()).toBe("rrlms-audit-log.xlsx");

  const pdfDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export PDF" }).click();
  expect((await pdfDownload).suggestedFilename()).toBe("rrlms-audit-log.pdf");

  await gotoRoute(page, "/approval-history");
  await reviewRoute(page, testInfo, {
    headingName: "Approval History",
    screenshotSlug: "approval-history",
    criticalLocators: [page.getByPlaceholder("Search by submission, report, or approver...")],
  });
  await page
    .getByPlaceholder("Search by submission, report, or approver...")
    .fill("SUB-2026-001");
  await page.locator("select").first().selectOption("Approved");
  await page.locator("select").nth(1).selectOption({ label: "Role: Manager" });
  await expect(page.getByText("Showing")).toContainText("approval records");

  const approvalDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export" }).click();
  expect((await approvalDownload).suggestedFilename()).toBe(
    "rrlms-approval-history.csv",
  );
});
