/**
 * Breadcrumbs: tests > e2e > support > submission workflow
 * Purpose: Share submission workflow helpers across approval and lifecycle end-to-end tests.
 * Public contract: Exports helper functions for seeded submission creation, approval actions, and lifecycle actions.
 */

import { expect, type Page } from "@playwright/test";

import { gotoRoute } from "./app";
import type { ActorName } from "./actors";

type CreateActorPage = (actor: ActorName) => Promise<Page>;

type LifecycleActionOptions = {
  action:
    | "SUBMITTED_TO_STATE"
    | "RETURNED_BY_STATE"
    | "ACCEPTED_BY_STATE"
    | "CLOSE";
  effectiveDate?: string;
  reason: string;
  comments: string;
  successMessage: string;
};

type ReviewSubmissionActionOptions = {
  actionValue:
    | "APPROVE"
    | "DENY"
    | "REQUEST_CLARIFICATION"
    | "RETURN_FOR_REWORK";
  actionLabel: "Approve" | "Deny" | "Request Clarification" | "Return For Rework";
  comments: string;
};

// Section: submission creation and lifecycle helpers

export async function createSubmissionFromCatalog(page: Page) {
  await gotoRoute(page, "/report-catalog");
  await page
    .getByPlaceholder("Search by report, ID, payor, state, or regulatory body...")
    .fill("RPT-001");
  await page.getByTestId("catalog-start-submission-RPT-001").click();
  await page.getByRole("button", { name: "Create Submission" }).click();
  await page.waitForURL(/\/submission\/.+/);

  const submissionRecordId = page.url().split("/submission/").pop()?.split("?")[0] ?? "";
  const submissionDisplayId = (
    (await page.getByRole("main").getByText(/^Submission ID:/).textContent()) ?? ""
  )
    .replace("Submission ID:", "")
    .trim();

  return { submissionRecordId, submissionDisplayId };
}

export async function applyLifecycleAction(
  page: Page,
  options: LifecycleActionOptions,
) {
  await page.getByRole("button", { name: "Filing" }).click();
  const submissionActionsSection = page.locator("section", {
    has: page.getByRole("heading", { name: "Submission Actions" }),
  });
  await expect(submissionActionsSection).toBeVisible();
  await submissionActionsSection.locator("select").first().selectOption(options.action);

  const effectiveDateInput = submissionActionsSection.locator('input[type="date"]');
  if (options.effectiveDate) {
    await effectiveDateInput.first().fill(options.effectiveDate);
  } else if (await effectiveDateInput.count()) {
    await effectiveDateInput.first().fill("");
  }

  await submissionActionsSection.getByPlaceholder("Provide a concise reason...").fill(options.reason);
  await submissionActionsSection.getByPlaceholder("Add action details for the audit trail...").fill(options.comments);
  await submissionActionsSection.getByRole("button", { name: "Apply Action" }).click();
  await expect(page.getByText(options.successMessage)).toBeVisible();
}

// Section: approval review helpers

export async function reviewSubmission(
  createActorPage: CreateActorPage,
  actor: ActorName,
  submissionDisplayId: string,
  decision: "Approved" | "Rejected",
  comments = `${decision} through Playwright`,
) {
  const actionValue = decision === "Rejected" ? "DENY" : "APPROVE";
  const actionLabel = decision === "Rejected" ? "Deny" : "Approve";
  return reviewSubmissionAction(createActorPage, actor, submissionDisplayId, {
    actionValue,
    actionLabel,
    comments,
  });
}

export async function reviewSubmissionAction(
  createActorPage: CreateActorPage,
  actor: ActorName,
  submissionDisplayId: string,
  options: ReviewSubmissionActionOptions,
) {
  const page = await createActorPage(actor);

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
  await page.getByTestId("submission-approval-action").selectOption(options.actionValue);
  await page.getByTestId("submission-approval-comments").fill(options.comments);
  await page.getByTestId("submission-approval-submit").click();

  await expect(page.getByText(`${options.actionLabel} completed successfully.`)).toBeVisible();

  return page;
}
