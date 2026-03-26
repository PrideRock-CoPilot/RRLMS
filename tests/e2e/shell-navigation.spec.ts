/**
 * Breadcrumbs: tests > e2e > shell navigation.spec
 * Purpose: Implement the shell navigation.spec module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { test, expect } from "./fixtures/actors";
import { acceptPendingAgreementIfPresent, gotoRoute } from "./support/app";
import { reviewRoute, waitForRouteReady } from "./support/certificationEvidence";

test("navigates the routed shell and handles unknown routes", async ({
  createActorPage,
}, testInfo) => {
  const page = await createActorPage("admin");

  await gotoRoute(page, "/");
  await acceptPendingAgreementIfPresent(page);
  await reviewRoute(page, testInfo, {
    headingName: "Dashboard",
    screenshotSlug: "shell-dashboard",
    criticalLocators: [page.getByText("My Pending Approvals").first()],
  });
  await expect(page.getByRole("button", { name: "Managed Access" })).toHaveCount(0);
  await expect(page.getByTestId("sidebar-account-trigger")).toContainText("Admin User");

  await page.getByTestId("sidebar-account-trigger").click();
  await expect(page.getByRole("menuitem", { name: "User Agreement" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Help Guide" })).toBeVisible();
  await page.getByRole("menuitem", { name: "Help Guide" }).click();
  await reviewRoute(page, testInfo, {
    headingName: "Help Guide",
    screenshotSlug: "shell-help-guide",
    criticalLocators: [page.getByText("Using Genie").first()],
  });
  await expect(page.getByText("Using Genie")).toBeVisible();
  await page.keyboard.press("Escape");

  await page.getByTestId("genie-toggle").click();
  await expect(page.getByTestId("genie-panel")).toBeVisible();

  await page
    .getByRole("complementary")
    .getByRole("link", { name: "Report Catalog", exact: true })
    .click();
  await waitForRouteReady(page, {
    headingName: "Report Catalog",
    criticalLocators: [
      page.getByPlaceholder("Search by report, ID, payor, state, or regulatory body..."),
    ],
  });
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
    await waitForRouteReady(page, {
      headingName: route.heading,
      criticalLocators:
        route.heading === "Submission Queue"
          ? [page.getByPlaceholder("Search by submission, report, owner, or current step...")]
          : route.heading === "Approval Inbox"
            ? [page.getByPlaceholder("Search by submission, report, step, or approver...")]
            : route.heading === "Approval History"
              ? [page.getByPlaceholder("Search by submission, report, or approver...")]
              : route.heading === "Audit Log"
                ? [page.getByText("Total Events").first()]
                : route.heading === "Admin Configuration"
                  ? [page.getByText(/Databricks-managed identity is the authentication source/i)]
                  : [],
    });
  }

  await reviewRoute(page, testInfo, {
    headingName: "Admin Configuration",
    screenshotSlug: "shell-admin-config",
    criticalLocators: [page.getByText(/Databricks-managed identity is the authentication source/i)],
  });

  await gotoRoute(page, "/reports-analytics");
  await waitForRouteReady(page, {
    headingName: "Analytics (FR-7)",
  });
  await expect(page).toHaveURL(/\/analytics$/);

  await gotoRoute(page, "/missing-e2e-route");
  await reviewRoute(page, testInfo, {
    headingName: "Page Not Found",
    screenshotSlug: "shell-not-found",
    criticalLocators: [page.getByRole("link", { name: "Go to Dashboard" })],
  });

  await page.getByRole("link", { name: "Go to Dashboard" }).click();
  await waitForRouteReady(page, {
    headingName: "Dashboard",
    criticalLocators: [page.getByText("My Pending Approvals").first()],
  });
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
