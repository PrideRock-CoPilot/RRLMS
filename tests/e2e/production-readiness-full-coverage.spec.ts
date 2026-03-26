/**
 * Breadcrumbs: tests > e2e > production readiness full coverage.spec
 * Purpose: Add an additive production-readiness suite that walks every major screen and the missing operator flows without changing the existing smoke coverage.
 * Public contract: Covers shell routes, standalone routes, Requests intake, and report-to-submission creation in one dedicated suite.
 */

import type { Page } from "@playwright/test";

import { test, expect } from "./fixtures/actors";
import { gotoRoute, uniqueValue } from "./support/app";
import { reviewRoute, waitForRouteReady } from "./support/certificationEvidence";
import {
  buildShellCoverageRoutes,
  buildStandaloneCoverageRoutes,
  expectLocatorsNotToOverlap,
  selectFirstNonPlaceholderOption,
  setChoiceField,
} from "./support/productionReadinessCoverage";

function submissionDetailTitle(page: Page) {
  return page.getByRole("main").getByText("Submission Detail", { exact: true }).first();
}

async function assertRequestsWorkspaceLayout(page: Page) {
  const listCard = page.getByTestId("requests-list-card");
  const createCard = page.getByTestId("requests-create-card");

  await expect(listCard).toBeVisible();
  await expect(createCard).toBeVisible();
  await expectLocatorsNotToOverlap(listCard, createCard);

  const detailCard = page.getByTestId("requests-detail-card");
  const actionCard = page.getByTestId("requests-action-card");
  const correspondenceCard = page.getByTestId("requests-correspondence-card");
  const hasDetailCards = await detailCard.isVisible().catch(() => false);

  if (!hasDetailCards) {
    await expect(page.getByTestId("requests-empty-detail")).toBeVisible();
    return;
  }

  await expect(actionCard).toBeVisible();
  await expect(correspondenceCard).toBeVisible();
  await expectLocatorsNotToOverlap(detailCard, actionCard);
  await expectLocatorsNotToOverlap(actionCard, correspondenceCard);
}

test.describe.serial("production readiness full coverage", () => {
  test("visits every primary shell route in a dedicated coverage pass", async ({
    createActorPage,
  }, testInfo) => {
    test.slow();

    const page = await createActorPage("admin");

    for (const route of buildShellCoverageRoutes(page)) {
      await gotoRoute(page, route.path);
      await reviewRoute(page, testInfo, route);
    }

    await gotoRoute(page, "/missing-production-readiness-route");
    await reviewRoute(page, testInfo, {
      headingName: "Page Not Found",
      screenshotSlug: "production-not-found",
      criticalLocators: [page.getByRole("link", { name: "Go to Dashboard" })],
    });
  });

  test("visits every standalone demo and studio route in a separate pass", async ({
    createActorPage,
  }, testInfo) => {
    test.slow();

    const page = await createActorPage("admin");

    for (const route of buildStandaloneCoverageRoutes(page)) {
      await gotoRoute(page, route.path);
      await reviewRoute(page, testInfo, route);
    }
  });

  test("keeps Requests readable at production widths and exercises both intake flows", async ({
    createActorPage,
  }, testInfo) => {
    test.slow();

    const page = await createActorPage("admin");
    const adHocDetail = uniqueValue("Playwright ad hoc intake");
    const reportChangeSummary = uniqueValue("Playwright report change");

    await gotoRoute(page, "/requests");
    await reviewRoute(page, testInfo, {
      headingName: "Requests",
      screenshotSlug: "production-requests-desktop",
      criticalLocators: [
        page.getByTestId("requests-list-card"),
        page.getByTestId("requests-create-card"),
      ],
    });
    await assertRequestsWorkspaceLayout(page);

    await page.setViewportSize({ width: 1120, height: 900 });
    await waitForRouteReady(page, {
      headingName: "Requests",
      criticalLocators: [
        page.getByTestId("requests-list-card"),
        page.getByTestId("requests-create-card"),
      ],
    });
    await assertRequestsWorkspaceLayout(page);
    await reviewRoute(page, testInfo, {
      headingName: "Requests",
      screenshotSlug: "production-requests-narrow",
      criticalLocators: [
        page.getByTestId("requests-list-card"),
        page.getByTestId("requests-create-card"),
      ],
    });

    await page.setViewportSize({ width: 1440, height: 1080 });
    await waitForRouteReady(page, {
      headingName: "Requests",
      criticalLocators: [page.getByTestId("requests-create-card")],
    });

    const adHocCreateCard = page.getByTestId("requests-create-card");
    await setChoiceField(adHocCreateCard.getByLabel("Request Source"), "Email");
    await setChoiceField(adHocCreateCard.getByLabel("Origin Channel"), "Inbox");
    await selectFirstNonPlaceholderOption(adHocCreateCard.getByLabel("Related Report"), {
      required: false,
    });
    await adHocCreateCard.getByLabel("Requester Name").fill("Playwright Intake Analyst");
    await adHocCreateCard.getByLabel("Requester Email").fill("playwright.intake@rrlms.local");
    await adHocCreateCard.getByLabel("State Contact Name").fill("State Intake Contact");
    await adHocCreateCard.getByLabel("State Contact Email").fill("state.intake@rrlms.local");
    await adHocCreateCard.getByLabel("Owner").fill("Playwright Analyst");
    await adHocCreateCard.getByLabel("Impacted Staff").fill("Analyst One\nAnalyst Two");
    await adHocCreateCard.getByLabel("Request detail").fill(adHocDetail);
    await adHocCreateCard.getByRole("button", { name: "Create Ad Hoc Request" }).click();

    await expect(page.getByText("Ad hoc request created successfully.")).toBeVisible();
    await expect(page.getByTestId("requests-detail-card")).toContainText(adHocDetail);

    const adHocActionCard = page.getByTestId("requests-action-card");
    await adHocActionCard.getByLabel("Request action").selectOption("START_REVIEW");
    await adHocActionCard.getByLabel("Owner").fill("Playwright Intake Lead");
    await adHocActionCard.getByLabel("Due Date").fill("2026-04-15");
    await adHocActionCard
      .getByLabel("Resolution summary")
      .fill("Playwright moved this intake into review for production-readiness coverage.");
    await adHocActionCard.getByRole("button", { name: "Apply Request Action" }).click();

    await expect(page.getByText("Ad hoc request updated successfully.")).toBeVisible();
    await expect(page.getByTestId("requests-detail-card")).toContainText(
      "Playwright Intake Lead",
    );

    const adHocCorrespondenceCard = page.getByTestId("requests-correspondence-card");
    await adHocCorrespondenceCard.getByLabel("Participants").fill(
      "playwright.intake@rrlms.local, state.intake@rrlms.local",
    );
    await adHocCorrespondenceCard
      .getByLabel("Subject")
      .fill("Playwright ad hoc intake follow-up");
    await adHocCorrespondenceCard
      .getByLabel("Summary")
      .fill("Captured a structured follow-up on the ad hoc intake request.");
    await adHocCorrespondenceCard
      .getByLabel("Evidence URL")
      .fill("https://example.com/rrlms/requests/adhoc-follow-up");
    await adHocCorrespondenceCard
      .getByRole("button", { name: "Record Correspondence" })
      .click();

    await expect(page.getByText("Correspondence recorded successfully.")).toBeVisible();
    await expect(page.getByTestId("requests-correspondence-card")).toContainText(
      "Playwright ad hoc intake follow-up",
    );
    await assertRequestsWorkspaceLayout(page);

    await page.getByRole("button", { name: /Report Change Requests/ }).click();
    await waitForRouteReady(page, {
      headingName: "Requests",
      criticalLocators: [
        page.getByTestId("requests-list-card"),
        page.getByTestId("requests-create-card"),
      ],
    });

    const reportChangeCreateCard = page.getByTestId("requests-create-card");
    await setChoiceField(reportChangeCreateCard.getByLabel("Request Source"), "State request");
    await setChoiceField(reportChangeCreateCard.getByLabel("Origin Channel"), "Email");
    await selectFirstNonPlaceholderOption(
      reportChangeCreateCard.getByLabel("Related Report"),
      { required: false },
    );
    await reportChangeCreateCard.getByLabel("Requester Name").fill("Playwright Change Analyst");
    await reportChangeCreateCard
      .getByLabel("Requester Email")
      .fill("playwright.change@rrlms.local");
    await reportChangeCreateCard.getByLabel("State Contact Name").fill("State Change Contact");
    await reportChangeCreateCard
      .getByLabel("State Contact Email")
      .fill("state.change@rrlms.local");
    await reportChangeCreateCard.getByLabel("Owner").fill("Playwright Change Lead");
    await reportChangeCreateCard.getByLabel("Request detail").fill(reportChangeSummary);
    await reportChangeCreateCard
      .getByRole("button", { name: "Create Report Change Request" })
      .click();

    await expect(page.getByText("Report change request created successfully.")).toBeVisible();
    await expect(page.getByTestId("requests-detail-card")).toContainText(
      reportChangeSummary,
    );

    const reportChangeActionCard = page.getByTestId("requests-action-card");
    await reportChangeActionCard
      .getByLabel("Report change action")
      .selectOption("START_REVIEW");
    await reportChangeActionCard.getByLabel("Owner").fill("Playwright Change Reviewer");
    await reportChangeActionCard.getByLabel("Due Date").fill("2026-04-20");
    await reportChangeActionCard
      .getByLabel("Implementation outcome")
      .fill("Change request moved into structured review for release readiness.");
    await reportChangeActionCard
      .getByRole("button", { name: "Apply Request Action" })
      .click();

    await expect(page.getByText("Report change request updated successfully.")).toBeVisible();
    await expect(page.getByTestId("requests-detail-card")).toContainText(
      "Playwright Change Reviewer",
    );

    const reportChangeCorrespondenceCard = page.getByTestId("requests-correspondence-card");
    await reportChangeCorrespondenceCard.getByLabel("Participants").fill(
      "playwright.change@rrlms.local, state.change@rrlms.local",
    );
    await reportChangeCorrespondenceCard
      .getByLabel("Subject")
      .fill("Playwright report change follow-up");
    await reportChangeCorrespondenceCard
      .getByLabel("Summary")
      .fill("Captured structured correspondence for the report change workflow.");
    await reportChangeCorrespondenceCard
      .getByLabel("Evidence URL")
      .fill("https://example.com/rrlms/requests/report-change-follow-up");
    await reportChangeCorrespondenceCard
      .getByRole("button", { name: "Record Correspondence" })
      .click();

    await expect(page.getByText("Correspondence recorded successfully.")).toBeVisible();
    await expect(page.getByTestId("requests-correspondence-card")).toContainText(
      "Playwright report change follow-up",
    );
    await reviewRoute(page, testInfo, {
      headingName: "Requests",
      screenshotSlug: "production-requests-complete",
      criticalLocators: [
        page.getByTestId("requests-detail-card"),
        page.getByTestId("requests-correspondence-card"),
      ],
    });
    await assertRequestsWorkspaceLayout(page);
  });

  test("creates a new report definition, opens the edit route, and starts a new submission", async ({
    createActorPage,
  }, testInfo) => {
    test.slow();

    const page = await createActorPage("admin");
    const reportName = uniqueValue("Production Coverage Report");
    const reportDescription = `${reportName} description`;

    await gotoRoute(page, "/report-catalog/new");
    await reviewRoute(page, testInfo, {
      headingName: "Add New Report",
      screenshotSlug: "production-report-new",
      criticalLocators: [page.locator('input[name="report_name"]')],
    });

    await page.locator('input[name="report_name"]').fill(reportName);
    await page.locator('textarea[name="description"]').fill(reportDescription);
    await page.getByTestId("report-form-save").click();

    await expect(page).toHaveURL(/\/report-catalog$/);
    await expect(page.getByText("Report created successfully")).toBeVisible();
    await page
      .getByPlaceholder("Search by report, ID, payor, state, or regulatory body...")
      .fill(reportName);

    const reportRow = page
      .locator('[data-testid^="catalog-report-row-"]')
      .filter({ hasText: reportName })
      .first();
    await expect(reportRow).toBeVisible();

    await reportRow.getByTitle("Edit report").click();
    await reviewRoute(page, testInfo, {
      headingName: "Edit Report",
      screenshotSlug: "production-report-edit",
      criticalLocators: [page.locator('input[name="report_name"]')],
    });
    await expect(page.locator('input[name="report_name"]')).toHaveValue(reportName);

    await gotoRoute(page, "/report-catalog");
    await page
      .getByPlaceholder("Search by report, ID, payor, state, or regulatory body...")
      .fill(reportName);
    await expect(reportRow).toBeVisible();
    await reportRow.getByRole("button", { name: "Start Submission" }).click();
    await expect(page.getByRole("heading", { name: "Start Submission" })).toBeVisible();
    await page.getByRole("button", { name: "Create Submission" }).click();

    await page.waitForURL(/\/submission\/.+/);
    await reviewRoute(page, testInfo, {
      headingLocator: submissionDetailTitle(page),
      screenshotSlug: "production-submission-detail",
      criticalLocators: [page.getByText("Current Owner").first()],
    });

    await page.getByTestId("submission-detail-tab-workflow").click();
    await expect(page.getByRole("heading", { name: "Approval Runtime" })).toBeVisible();
    await page.getByRole("button", { name: /^Work Items/ }).click();
    await expect(page.getByRole("button", { name: "Add Task" })).toBeVisible();
    await page.getByRole("button", { name: "Filing" }).click();
    await expect(
      page.locator("section", {
        has: page.getByRole("heading", { name: "Submission Actions" }),
      }),
    ).toBeVisible();
  });
});
