/**
 * Breadcrumbs: tests > e2e > submission workflow.spec
 * Purpose: Implement the submission workflow.spec module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { test, expect } from "./fixtures/actors";
import { gotoRoute, readOpenedUrls } from "./support/app";
import type { ActorName } from "./support/actors";


// Section: module implementation

test("creates a seeded submission, updates detail records, and advances approvals", async ({
  createActorPage,
}) => {
  test.slow();

  const adminPage = await createActorPage("admin");
  const { submissionRecordId, submissionDisplayId } = await createSubmissionFromCatalog(
    adminPage,
  );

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
  await adminPage
    .getByTestId("submission-action-select")
    .selectOption("EXTENSION_REQUESTED");
  await adminPage
    .getByTestId("submission-action-effective-date")
    .fill(extendedDueDate);
  await adminPage
    .getByTestId("submission-action-reason")
    .fill("State granted additional review time");
  await adminPage
    .getByTestId("submission-action-comments")
    .fill("Playwright extension request");
  await adminPage.getByTestId("submission-action-submit").click();
  await expect(adminPage.getByText("Request Extension completed successfully.")).toBeVisible();
  await expect(adminPage.getByText(extendedDueDate).first()).toBeVisible();

  await gotoRoute(adminPage, "/submission-queue");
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
});

test("records a rejection from the approval inbox", async ({ createActorPage }) => {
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
  await adminPage.getByTestId("submission-detail-tab-workflow").click();
  await expect(adminPage.getByText(/^Denied$/).first()).toBeVisible();
  await expect(
    adminPage
      .locator('[data-testid^="submission-approval-"]')
      .filter({ hasText: "Manager rejected via Playwright" })
      .first(),
  ).toBeVisible();
});

test("closes a submission through submission actions", async ({ createActorPage }) => {
  const adminPage = await createActorPage("admin");
  const { submissionRecordId } = await createSubmissionFromCatalog(adminPage);

  await gotoRoute(adminPage, `/submission/${submissionRecordId}`);
  await applyLifecycleAction(adminPage, {
    action: "CLOSE",
    reason: "Playwright close action",
    comments: "Closed during workflow testing",
    successMessage: "Close Submission completed successfully.",
  });
  await expect(adminPage.getByText("Status: Closed")).toBeVisible();
});

async function createSubmissionFromCatalog(
  page: import("@playwright/test").Page,
) {
  await gotoRoute(page, "/report-catalog");
  await page
    .getByPlaceholder("Search by report, ID, payor, state, or regulatory body...")
    .fill("RPT-001");
  await page.getByTestId("catalog-start-submission-RPT-001").click();
  await page.getByRole("button", { name: "Create Submission" }).click();
  await page.waitForURL(/\/submission\/.+/);

  const submissionRecordId = page.url().split("/submission/").pop()?.split("?")[0] ?? "";
  const submissionDisplayId = ((await page.getByRole("main").getByText(/^Submission ID:/).textContent()) ?? "").replace("Submission ID:", "").trim();

  return { submissionRecordId, submissionDisplayId };
}

async function applyLifecycleAction(
  page: import("@playwright/test").Page,
  options: {
    action:
      | "SUBMITTED_TO_STATE"
      | "RETURNED_BY_STATE"
      | "ACCEPTED_BY_STATE"
      | "CLOSE";
    effectiveDate?: string;
    reason: string;
    comments: string;
    successMessage: string;
  },
) {
  await page.getByRole("button", { name: "Filing" }).click();
  await page.getByTestId("submission-action-select").selectOption(options.action);

  const effectiveDateInput = page.getByTestId("submission-action-effective-date");
  if (options.effectiveDate) {
    await effectiveDateInput.fill(options.effectiveDate);
  } else if (await effectiveDateInput.count()) {
    await effectiveDateInput.fill("");
  }

  await page.getByTestId("submission-action-reason").fill(options.reason);
  await page.getByTestId("submission-action-comments").fill(options.comments);
  await page.getByTestId("submission-action-submit").click();
  await expect(page.getByText(options.successMessage)).toBeVisible();
}

async function reviewSubmission(
  createActorPage: (actor: ActorName) => Promise<import("@playwright/test").Page>,
  actor: ActorName,
  submissionDisplayId: string,
  decision: "Approved" | "Rejected",
  comments = `${decision} through Playwright`,
) {
  const page = await createActorPage(actor);
  const actionValue = decision === "Rejected" ? "DENY" : "APPROVE";
  const actionLabel = decision === "Rejected" ? "Deny" : "Approve";

  await gotoRoute(page, "/approval-inbox");
  await page
    .getByPlaceholder("Search by submission, report, step, or approver...")
    .fill(submissionDisplayId);
  await page
    .getByRole("row", { name: new RegExp(submissionDisplayId) })
    .getByRole("link", { name: "Review Assignment" })
    .click();
  await expect(page.getByText(`Submission ID: ${submissionDisplayId}`)).toBeVisible();
  await page.getByTestId("submission-detail-tab-workflow").click();
  await page.getByRole("button", { name: "Review Current Assignment" }).click();
  await page.getByTestId("submission-approval-action").selectOption(actionValue);
  await page.getByTestId("submission-approval-comments").fill(comments);
  await page.getByTestId("submission-approval-submit").click();

  await expect(page.getByText(`${actionLabel} completed successfully.`)).toBeVisible();

  return page;
}
