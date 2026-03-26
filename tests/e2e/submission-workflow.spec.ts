/**
 * Breadcrumbs: tests > e2e > submission workflow.spec
 * Purpose: Implement the submission workflow.spec module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import type { Page } from "@playwright/test";

import { test, expect } from "./fixtures/actors";
import { gotoRoute, readOpenedUrls } from "./support/app";
import { reviewRoute, waitForRouteReady } from "./support/certificationEvidence";
import {
  applyLifecycleAction,
  createSubmissionFromCatalog,
  reviewSubmission,
  reviewSubmissionAction,
} from "./support/submissionWorkflow";

function submissionDetailTitle(page: Page) {
  return page.getByRole("main").getByText("Submission Detail", { exact: true }).first();
}

// Section: module implementation

test("creates a seeded submission, updates detail records, and advances approvals", async ({
  createActorPage,
}, testInfo) => {
  test.slow();

  const adminPage = await createActorPage("admin");
  const { submissionRecordId, submissionDisplayId } = await createSubmissionFromCatalog(
    adminPage,
  );

  await reviewRoute(adminPage, testInfo, {
    headingLocator: submissionDetailTitle(adminPage),
    screenshotSlug: "submission-workflow-detail-start",
    criticalLocators: [adminPage.getByText("Current Owner").first()],
  });

  expect(submissionRecordId).not.toBe("");
  expect(submissionDisplayId).toContain("SUB-");

  await expect(adminPage.getByText("Current Owner").first()).toBeVisible();
  await expect(
    adminPage
      .getByRole("main")
      .getByText(/Mike Chen|Sarah Johnson|Emily Davis/)
      .first(),
  ).toBeVisible();

  const taskName = `${submissionDisplayId} Playwright Task`;
  await adminPage.getByRole("button", { name: /^Work Items/ }).click();
  await adminPage.getByRole("button", { name: "Add Task" }).click();
  await adminPage.getByTitle("Task name").fill(taskName);
  await adminPage.getByTitle("Task description").fill("Playwright task description");
  await adminPage.getByRole("button", { name: "Add Task" }).last().click();
  await expect(adminPage.getByText("Task added successfully.")).toBeVisible();

  const taskRow = adminPage
    .locator('[data-testid^="submission-task-"]')
    .filter({ hasText: taskName });
  await taskRow.getByTitle("Update task status").selectOption("COMPLETED");
  await expect(adminPage.getByText("Task status updated to COMPLETED.")).toBeVisible();

  const artifactName = `${submissionDisplayId} Artifact`;
  await adminPage.getByRole("button", { name: "Upload Artifact" }).click();
  await adminPage.getByTitle("Artifact name").fill(artifactName);
  await adminPage
    .getByTitle("Artifact URL")
    .fill("https://example.com/rrlms/playwright-artifact.xlsx");
  await adminPage.getByRole("button", { name: "Upload Artifact" }).last().click();
  await expect(adminPage.getByText("Artifact uploaded successfully.")).toBeVisible();

  const artifactRow = adminPage
    .locator('[data-testid^="submission-artifact-"]')
    .filter({ hasText: artifactName });
  await artifactRow.getByTitle("Download").click();
  await expect
    .poll(async () => {
      const openedUrls = await readOpenedUrls(adminPage);
      return openedUrls[openedUrls.length - 1] ?? "";
    })
    .toBe("https://example.com/rrlms/playwright-artifact.xlsx");

  adminPage.once("dialog", (dialog) => dialog.accept());
  await artifactRow.getByTitle("Archive").click();
  await expect(adminPage.getByText("Artifact archived successfully.")).toBeVisible();
  await expect(artifactRow.getByTitle("Archive")).toHaveCount(0);

  const commentText = `${submissionDisplayId} detail comment`;
  await adminPage.getByPlaceholder(/Add a comment/).fill(commentText);
  await adminPage.getByRole("button", { name: "Post Comment" }).click();
  await expect(adminPage.getByText(commentText)).toBeVisible();

  const extendedDueDate = "2026-04-30";
  await adminPage.getByRole("button", { name: "Filing" }).click();
  const submissionActionsSection = adminPage.locator("section", {
    has: adminPage.getByRole("heading", { name: "Submission Actions" }),
  });
  await expect(submissionActionsSection).toBeVisible();
  await submissionActionsSection.locator("select").first().selectOption("EXTENSION_REQUESTED");
  await submissionActionsSection.locator('input[type="date"]').first().fill(extendedDueDate);
  await submissionActionsSection
    .getByPlaceholder("Provide a concise reason...")
    .fill("State granted additional review time");
  await submissionActionsSection
    .getByPlaceholder("Add action details for the audit trail...")
    .fill("Playwright extension request");
  await submissionActionsSection.getByRole("button", { name: "Apply Action" }).click();
  await expect(adminPage.getByText("Request Extension completed successfully.")).toBeVisible();
  await expect(adminPage.getByText(extendedDueDate).first()).toBeVisible();

  await gotoRoute(adminPage, "/submission-queue");
  await reviewRoute(adminPage, testInfo, {
    headingName: "Submission Queue",
    screenshotSlug: "submission-workflow-queue",
    criticalLocators: [
      adminPage.getByPlaceholder("Search by submission, report, owner, or current step..."),
    ],
  });
  await adminPage
    .getByPlaceholder("Search by submission, report, owner, or current step...")
    .fill(submissionDisplayId);
  await expect(adminPage.getByText(submissionDisplayId)).toBeVisible();

  await reviewSubmission(createActorPage, "analyst", submissionDisplayId, "Approved");
  await reviewSubmission(createActorPage, "manager", submissionDisplayId, "Approved");
  const compliancePage = await reviewSubmission(
    createActorPage,
    "compliance",
    submissionDisplayId,
    "Approved",
  );

  await gotoRoute(adminPage, `/submission/${submissionRecordId}`);
  await adminPage.getByTestId("submission-detail-tab-workflow").click();
  await expect(
    adminPage.locator('[data-testid^="submission-approval-"]').filter({
      hasText: "Resolved by Approve",
    }),
  ).toHaveCount(3);
  await expect(adminPage.getByText("Status: Ready to Submit")).toBeVisible();

  await applyLifecycleAction(adminPage, {
    action: "SUBMITTED_TO_STATE",
    effectiveDate: "2026-04-20",
    reason: "Initial filing submitted to the regulator",
    comments: "Playwright submitted-to-state action",
    successMessage: "Submit to State completed successfully.",
  });
  await expect(adminPage.getByText("Status: Submitted to State")).toBeVisible();
  await expect(
    adminPage.getByText("Playwright submitted-to-state action").first(),
  ).toBeVisible();

  await applyLifecycleAction(adminPage, {
    action: "RETURNED_BY_STATE",
    effectiveDate: "2026-04-23",
    reason: "State returned the filing for corrections",
    comments: "Playwright returned-by-state action",
    successMessage: "Returned by State completed successfully.",
  });
  await expect(adminPage.getByText("Status: Returned by State")).toBeVisible();
  await expect(adminPage.getByText("Lifecycle Flag: Returned by State")).toBeVisible();
  await expect(
    adminPage.getByText("Playwright returned-by-state action").first(),
  ).toBeVisible();

  await gotoRoute(compliancePage, "/approval-inbox");
  await compliancePage
    .getByPlaceholder("Search by submission, report, step, or approver...")
    .fill(submissionDisplayId);
  await expect(
    compliancePage.getByText("No current approval steps matched this view."),
  ).toBeVisible();

  await gotoRoute(adminPage, "/submission-queue");
  await adminPage
    .getByPlaceholder("Search by submission, report, owner, or current step...")
    .fill(submissionDisplayId);
  const queueRow = adminPage.getByTestId(`submission-queue-row-${submissionRecordId}`);
  await expect(queueRow).toContainText("Returned by State");
  await expect(queueRow).toContainText("Lifecycle Flag: Returned by State");

  await gotoRoute(adminPage, "/reports");
  await waitForRouteReady(adminPage, {
    headingName: "Reports",
  });
  await adminPage.getByRole("button", { name: "Risk Metrics" }).click();
  await expect(adminPage.getByText("Flagged Lifecycle Items")).toBeVisible();
  await expect(
    adminPage.getByRole("checkbox", { name: "Returned / Reopened" }),
  ).toBeVisible();

  await gotoRoute(adminPage, `/submission/${submissionRecordId}`);
  await applyLifecycleAction(adminPage, {
    action: "SUBMITTED_TO_STATE",
    effectiveDate: "2026-04-25",
    reason: "Corrected filing resubmitted",
    comments: "Playwright resubmission to state",
    successMessage: "Submit to State completed successfully.",
  });
  await expect(adminPage.getByText("Status: Submitted to State")).toBeVisible();

  await applyLifecycleAction(adminPage, {
    action: "ACCEPTED_BY_STATE",
    effectiveDate: "2026-04-28",
    reason: "State accepted the corrected filing",
    comments: "Playwright accepted-by-state action",
    successMessage: "Accepted by State completed successfully.",
  });
  await expect(adminPage.getByText("Status: Completed")).toBeVisible();
  await expect(
    adminPage.getByText("Playwright accepted-by-state action").first(),
  ).toBeVisible();
  await reviewRoute(adminPage, testInfo, {
    headingLocator: submissionDetailTitle(adminPage),
    screenshotSlug: "submission-workflow-complete",
    criticalLocators: [adminPage.getByText("Status: Completed").first()],
  });
});

test("records a rejection from the approval inbox", async ({ createActorPage }, testInfo) => {
  test.slow();

  const adminPage = await createActorPage("admin");
  const { submissionRecordId, submissionDisplayId } = await createSubmissionFromCatalog(
    adminPage,
  );

  await reviewSubmission(createActorPage, "analyst", submissionDisplayId, "Approved");
  await reviewSubmission(
    createActorPage,
    "manager",
    submissionDisplayId,
    "Rejected",
    "Manager rejected via Playwright",
  );

  await gotoRoute(adminPage, `/submission/${submissionRecordId}`);
  await reviewRoute(adminPage, testInfo, {
    headingLocator: submissionDetailTitle(adminPage),
    screenshotSlug: "submission-workflow-rejection",
    criticalLocators: [adminPage.getByTestId("submission-detail-tab-workflow")],
  });
  await adminPage.getByTestId("submission-detail-tab-workflow").click();
  await expect(adminPage.getByText(/^Denied$/).first()).toBeVisible();
  await expect(
    adminPage
      .locator('[data-testid^="submission-approval-"]')
      .filter({ hasText: "Manager rejected via Playwright" })
      .first(),
  ).toBeVisible();
});

test("routes clarification requests back to the submission team from the approval inbox", async ({
  createActorPage,
}, testInfo) => {
  test.slow();

  const adminPage = await createActorPage("admin");
  const { submissionRecordId, submissionDisplayId } = await createSubmissionFromCatalog(
    adminPage,
  );

  await reviewSubmission(createActorPage, "analyst", submissionDisplayId, "Approved");
  await reviewSubmissionAction(createActorPage, "manager", submissionDisplayId, {
    actionValue: "REQUEST_CLARIFICATION",
    actionLabel: "Request Clarification",
    comments: "Manager requested clarification via Playwright",
  });

  await gotoRoute(adminPage, `/submission/${submissionRecordId}`);
  await reviewRoute(adminPage, testInfo, {
    headingLocator: submissionDetailTitle(adminPage),
    screenshotSlug: "submission-workflow-clarification",
    criticalLocators: [adminPage.getByText("Clarification requested on 1 approval group(s).")],
  });
  await expect(
    adminPage.getByText("Clarification requested on 1 approval group(s)."),
  ).toBeVisible();
  await adminPage.getByTestId("submission-detail-tab-workflow").click();
  await expect(adminPage.getByText("Clarification Requested").first()).toBeVisible();
  await expect(
    adminPage
      .locator('[data-testid^="submission-approval-"]')
      .filter({ hasText: "Manager requested clarification via Playwright" })
      .first(),
  ).toBeVisible();
});

test("closes a submission through submission actions", async ({ createActorPage }, testInfo) => {
  const adminPage = await createActorPage("admin");
  const { submissionRecordId } = await createSubmissionFromCatalog(adminPage);

  await gotoRoute(adminPage, `/submission/${submissionRecordId}`);
  await waitForRouteReady(adminPage, {
    headingLocator: submissionDetailTitle(adminPage),
    criticalLocators: [adminPage.getByTestId("submission-detail-tab-filing")],
  });
  await applyLifecycleAction(adminPage, {
    action: "CLOSE",
    reason: "Playwright close action",
    comments: "Closed during workflow testing",
    successMessage: "Close Submission completed successfully.",
  });
  await expect(adminPage.getByText("Status: Closed")).toBeVisible();
  await reviewRoute(adminPage, testInfo, {
    headingLocator: submissionDetailTitle(adminPage),
    screenshotSlug: "submission-workflow-closed",
    criticalLocators: [adminPage.getByText("Status: Closed").first()],
  });
});
