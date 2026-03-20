/**
 * Breadcrumbs: tests > e2e > shell navigation.spec
 * Purpose: Implement the shell navigation.spec module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { test, expect } from "./fixtures/actors";
import { acceptPendingAgreementIfPresent, gotoRoute } from "./support/app";

test("navigates the routed shell and handles unknown routes", async ({
  createActorPage,
}) => {
  const page = await createActorPage("admin");

  await gotoRoute(page, "/");
  await acceptPendingAgreementIfPresent(page);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Managed Access" })).toHaveCount(0);
  await expect(page.getByTestId("sidebar-account-trigger")).toContainText("Admin User");

  await page.getByTestId("sidebar-account-trigger").click();
  await expect(page.getByRole("menuitem", { name: "User Agreement" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Help Guide" })).toBeVisible();
  await page.getByRole("menuitem", { name: "Help Guide" }).click();
  await expect(page.getByRole("heading", { name: "Help Guide" })).toBeVisible();
  await expect(page.getByText("Using Genie")).toBeVisible();
  await page.keyboard.press("Escape");

  await page.getByTestId("genie-toggle").click();
  await expect(page.getByTestId("genie-panel")).toBeVisible();

  await page
    .getByRole("complementary")
    .getByRole("link", { name: "Report Catalog", exact: true })
    .click();
  await expect(page.getByRole("heading", { name: "Report Catalog" })).toBeVisible();
  await expect(page.getByTestId("genie-panel")).toBeVisible();
  await page.getByTestId("genie-panel").getByRole("button", { name: "Close Genie" }).click();
  await expect(page.getByTestId("genie-panel")).toHaveCount(0);

  await page.getByTestId("sidebar-collapse-toggle").click();
  await expect(page.getByTestId("sidebar-expand-toggle")).toBeVisible();
  await page.getByTestId("sidebar-expand-toggle").click();

  const routes = [
    { linkName: "Report Catalog", heading: "Report Catalog" },
    { linkName: "Submission Queue", heading: "Submission Queue" },
    { linkName: "Approval Inbox", heading: "Approval Inbox" },
    { linkName: "Reports", heading: "Reports" },
    { linkName: "Analytics", heading: "Analytics (FR-7)" },
    { linkName: "Approval History", heading: "Approval History" },
    { linkName: "Audit Log", heading: "Audit Log" },
    { linkName: "Email Templates", heading: "Email Templates" },
    { linkName: "System Configuration", heading: "Admin Configuration" },
  ];

  for (const route of routes) {
    await page
      .getByRole("complementary")
      .getByRole("link", { name: route.linkName, exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: route.heading, exact: true }),
    ).toBeVisible();
  }

  await gotoRoute(page, "/reports-analytics");
  await expect(
    page.getByRole("heading", { name: "Analytics (FR-7)" }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/analytics$/);

  await gotoRoute(page, "/missing-e2e-route");
  await expect(
    page.getByRole("heading", { name: "Page Not Found" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Go to Dashboard" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
});

test("keeps protected routes closed by default for anonymous sessions", async ({
  createActorPage,
}) => {
  const page = await createActorPage("anonymous");

  await gotoRoute(page, "/analytics");

  await expect(
    page.getByRole("heading", { name: "Databricks Login Required", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Submit Access Request", exact: true }),
  ).toBeDisabled();
  await expect(page.getByRole("complementary")).toHaveCount(0);
});

test("blocks direct navigation to admin-only routes for non-admin users", async ({
  createActorPage,
}) => {
  const page = await createActorPage("manager");

  await gotoRoute(page, "/audit-log");

  await expect(
    page.getByRole("heading", { name: "Restricted Area", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Current role: MANAGER")).toBeVisible();
  await expect(page.getByRole("complementary")).toHaveCount(0);
});
