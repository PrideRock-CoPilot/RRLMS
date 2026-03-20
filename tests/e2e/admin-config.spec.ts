/**
 * Breadcrumbs: tests > e2e > admin config.spec
 * Purpose: Implement the admin config.spec module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { test, expect } from "./fixtures/actors";
import { acceptPendingAgreementIfPresent, gotoRoute, uniqueValue } from "./support/app";

test("creates admin configuration records and runs the SLA scan", async ({
  createActorPage,
}) => {
  test.slow();

  const suffix = uniqueValue("admin");
  const dropdownValue = `Playwright Payor ${suffix}`;
  const holidayCode = `PW-${Date.now()}`;
  const holidayName = `Playwright Holiday ${suffix}`;
  const principal = `playwright-${Date.now()}@rrlms.local`;
  const assignmentPrincipal = `access-${Date.now()}@rrlms.local`;
  const notificationCode = `PW_RULE_${Date.now()}`;
  const slaCode = `PW_SLA_${Date.now()}`;
  const agreementTitle = `Playwright Agreement ${suffix}`;

  const page = await createActorPage("admin");
  await gotoRoute(page, "/admin-config");
  await acceptPendingAgreementIfPresent(page);
  await expect(
    page.getByRole("heading", { name: "Admin Configuration" }),
  ).toBeVisible();

  await page.getByPlaceholder("Enter value...").fill(dropdownValue);
  await page.getByRole("button", { name: "Add Value" }).click();
  await expect(page.getByText("Dropdown value created successfully.")).toBeVisible();
  const dropdownRow = page.locator("tr").filter({ hasText: dropdownValue });
  await expect(dropdownRow).toBeVisible();
  await dropdownRow.getByTitle("Deactivate value").click();
  await expect(
    page.getByText("Dropdown value deactivated successfully."),
  ).toBeVisible();
  await expect(dropdownRow).toContainText("Inactive");

  await page.getByRole("button", { name: "Holiday Calendars" }).click();
  await page.getByPlaceholder("Code (e.g., US_MN)").fill(holidayCode);
  await page.getByPlaceholder("State").fill("MN");
  await page.getByPlaceholder("Calendar Name").fill(holidayName);
  await page.getByRole("button", { name: "Create Calendar Entry" }).click();
  await expect(
    page.getByText("Holiday calendar entry created successfully."),
  ).toBeVisible();
  await expect(page.locator("tr").filter({ hasText: holidayCode })).toBeVisible();

  await page.getByRole("button", { name: "Role Scopes" }).click();
  await page.getByPlaceholder("Principal ID").fill(principal);
  await page.getByTitle("Select role").selectOption("COMPLIANCE");
  await page.getByPlaceholder("LOB (optional)").fill("Medicaid");
  await page.getByPlaceholder(/^State \(optional\)$/).fill("MN");
  await page.getByPlaceholder(/^Submission State \(optional\)$/).fill(
    "REGULATORY_REVIEW",
  );
  await page.getByRole("button", { name: "Create Scope" }).click();
  await expect(page.getByText("Role scope created successfully.")).toBeVisible();
  await expect(page.locator("tr").filter({ hasText: principal })).toBeVisible();

  await page.getByRole("button", { name: "Access Control" }).click();
  await expect(
    page.getByRole("heading", { name: "Create Role Assignment" }),
  ).toBeVisible();
  await page.getByPlaceholder("user@company.com").fill(assignmentPrincipal);
  await page.getByTitle("Assignment role").selectOption("MANAGER");
  await page
    .getByPlaceholder("Why this user or group needs access.")
    .fill("Playwright direct role assignment");
  await page.getByRole("button", { name: "Create Role Assignment" }).click();
  await expect(page.getByText("Role assignment created successfully.")).toBeVisible();
  await expect(page.locator("tr").filter({ hasText: assignmentPrincipal })).toBeVisible();

  await page.getByPlaceholder("Agreement title").fill(agreementTitle);
  await page.getByRole("button", { name: "Create User Agreement" }).click();
  await expect(page.getByText("User agreement created successfully.")).toBeVisible();
  await expect(page.getByText(/Active agreements:/)).toBeVisible();
  await page.getByTestId("sidebar-account-trigger").click();
  await page.getByRole("menuitem", { name: "User Agreement" }).click();
  await expect(page.getByRole("heading", { name: "User Agreement" })).toBeVisible();
  await expect(page.getByRole("heading", { name: agreementTitle, exact: true })).toBeVisible();
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Notifications" }).click();
  await page.getByPlaceholder("Rule Code").fill(notificationCode);
  await page
    .getByPlaceholder("Recipients (comma-separated)")
    .fill("playwright@rrlms.local");
  await page.getByRole("button", { name: "Create Rule" }).click();
  await expect(
    page.getByText("Notification rule created successfully."),
  ).toBeVisible();
  await expect(page.locator("tr").filter({ hasText: notificationCode })).toBeVisible();

  await page.getByRole("button", { name: "SLA Profiles" }).click();
  await page.getByPlaceholder("Profile Code").fill(slaCode);
  await page.getByPlaceholder("Profile Name").fill("Playwright SLA");
  await page.getByPlaceholder("Description").fill("Playwright SLA profile");
  await page.getByPlaceholder("Review Days").fill("4");
  await page.getByPlaceholder("Submission Days").fill("8");
  await page.getByRole("button", { name: "Create SLA Profile" }).click();
  await expect(page.getByText("SLA profile created successfully.")).toBeVisible();
  await expect(page.locator("tr").filter({ hasText: slaCode })).toBeVisible();

  await page.getByRole("button", { name: "Operations" }).click();
  await page.getByRole("button", { name: "Run SLA Scan" }).click();
  await expect(page.getByText("SLA scan completed.")).toBeVisible();

  const archiveButton = page.locator('[data-testid^="archive-export-job-"]').first();
  await expect(archiveButton).toBeVisible();
  await archiveButton.click();
  await expect(page.getByText("Export job archived successfully.")).toBeVisible();
});
