/**
 * Breadcrumbs: tests > e2e > report catalog.spec
 * Purpose: Implement the report catalog.spec module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { test, expect } from "./fixtures/actors";
import { gotoRoute, uniqueValue } from "./support/app";

const reportName = uniqueValue("Playwright Report");
const reportDescription = `${reportName} baseline description`;
const updatedDescription = `${reportName} updated description`;
const workflowTaskName = `${reportName} Workflow Task`;
const approvalStepName = `${reportName} Manager Approval`;
const approvalGroupLabel = `${reportName} Approval Group`;

// Section: report catalog authoring flow coverage

test.describe.serial("report catalog authoring", () => {
  test("creates a report definition and persists edits across the authoring tabs", async ({
    createActorPage,
  }) => {
    test.slow();

    const page = await createActorPage("admin");
    await gotoRoute(page, "/report-catalog/new");

    await expect(page.getByRole("heading", { name: "Add New Report" })).toBeVisible();
    await page.locator('input[name="report_name"]').fill(reportName);
    await page.locator('textarea[name="description"]').fill(reportDescription);

    await page.getByTestId("report-form-save").click();
    await expect(page).toHaveURL(/\/report-catalog$/);
    await expect(page.getByText("Report created successfully")).toBeVisible();

    await page
      .getByPlaceholder("Search by report, ID, payor, state, or regulatory body...")
      .fill(reportName);
    const createdRow = page
      .locator('[data-testid^="catalog-report-row-"]')
      .filter({ hasText: reportName })
      .first();
    await expect(createdRow).toBeVisible();

    await createdRow.getByTitle("Edit report").click();
    await expect(page.getByRole("heading", { name: "Edit Report" })).toBeVisible();
    await expect(page.locator('input[name="report_name"]')).toHaveValue(reportName);
    await expect(page.locator('textarea[name="description"]')).toHaveValue(
      reportDescription,
    );

    await page.getByTestId("report-form-tab-schedule").click();
    await expect(page.getByRole("heading", { name: "Report Schedule" })).toBeVisible();
    await page.getByTitle("Select report frequency").selectOption("Quarterly");
    await page.getByTitle("Select submission channel").selectOption("EMAIL");

    await page.getByTestId("report-form-tab-layout").click();
    await expect(page.getByRole("heading", { name: "Layout Templates" })).toBeVisible();

    await page.getByTestId("report-form-tab-sql").click();
    await expect(page.getByRole("heading", { name: "Query Version History" })).toBeVisible();

    await page.getByTestId("report-form-tab-workflow").click();
    await expect(page.getByRole("heading", { name: "Workflow Configuration" })).toBeVisible();
    await page.getByTestId("workflow-step-add-task").click();
    await page
      .getByTestId("workflow-step-1")
      .getByPlaceholder("e.g., Validate Data Quality")
      .fill(workflowTaskName);
    await page.getByTestId("workflow-step-add-approval").click();
    await page
      .getByTestId("workflow-step-2")
      .getByPlaceholder("e.g., Manager Approval")
      .fill(approvalStepName);
    await page
      .getByTestId("workflow-approval-group-label-2")
      .fill(approvalGroupLabel);
    await page.getByTestId("workflow-approval-mode-2").selectOption("ANY");
    await page
      .getByTestId("workflow-any-activation-strategy-2")
      .selectOption("PRIMARY_SUBSET_FIRST");
    await page.getByTestId("workflow-minimum-approvals-2").fill("1");
    await page
      .getByTestId("workflow-assignment-targets-2")
      .fill("Sarah Johnson|sarah.johnson@example.com|MANAGER");

    await page.getByTestId("report-form-tab-storage").click();
    await expect(page.getByRole("heading", { name: "Storage & Document Links" })).toBeVisible();

    await page.getByTestId("report-form-tab-notes").click();
    await expect(page.getByRole("heading", { name: "General Notes" })).toBeVisible();

    await page.getByTestId("report-form-tab-basic").click();
    await page.locator('textarea[name="description"]').fill(updatedDescription);
    await page.getByTestId("report-form-save").click();

    await expect(page).toHaveURL(/\/report-catalog$/);
    await expect(page.getByText("Report updated successfully")).toBeVisible();

    await page
      .getByPlaceholder("Search by report, ID, payor, state, or regulatory body...")
      .fill(reportName);
    await expect(createdRow).toContainText("Quarterly");
    await createdRow.getByTitle("Edit report").click();
    await page.getByTestId("report-form-tab-workflow").click();
    await expect(
      page
        .getByTestId("workflow-step-1")
        .getByPlaceholder("e.g., Validate Data Quality"),
    ).toHaveValue(workflowTaskName);
    await expect(
      page
        .getByTestId("workflow-step-2")
        .getByPlaceholder("e.g., Manager Approval"),
    ).toHaveValue(approvalStepName);
    await expect(page.getByTestId("workflow-approval-group-label-2")).toHaveValue(
      approvalGroupLabel,
    );
    await expect(page.getByTestId("workflow-approval-mode-2")).toHaveValue("ANY");
  });

  test("deactivates, reactivates, and starts a submission from the new report", async ({
    createActorPage,
  }) => {
    test.slow();

    const page = await createActorPage("admin");
    await gotoRoute(page, "/report-catalog");

    await page
      .getByPlaceholder("Search by report, ID, payor, state, or regulatory body...")
      .fill(reportName);

    const row = page
      .locator('[data-testid^="catalog-report-row-"]')
      .filter({ hasText: reportName })
      .first();
    await expect(row).toBeVisible();

    page.once("dialog", (dialog) => dialog.accept());
    await row.getByTitle("Deactivate report").click();
    await expect(
      page.getByText("Catalog entry deactivated successfully."),
    ).toBeVisible();

    await page.getByLabel("Show Inactive").check();
    const inactiveRow = page
      .locator('[data-testid^="catalog-report-row-"]')
      .filter({ hasText: reportName })
      .first();
    await expect(inactiveRow).toContainText("Inactive");

    page.once("dialog", (dialog) => dialog.accept());
    await inactiveRow.getByTitle("Reactivate report").click();
    await expect(
      page.getByText("Catalog entry reactivated successfully."),
    ).toBeVisible();

    await page
      .getByPlaceholder("Search by report, ID, payor, state, or regulatory body...")
      .fill(reportName);
    const activeRow = page
      .locator('[data-testid^="catalog-report-row-"]')
      .filter({ hasText: reportName })
      .first();
    await expect(activeRow).toContainText("Active");

    await activeRow.getByRole("button", { name: "Start Submission" }).click();
    await expect(page.getByRole("heading", { name: "Start Submission" })).toBeVisible();
    await page.getByRole("button", { name: "Create Submission" }).click();

    await page.waitForURL(/\/submission\/.+/);
    await expect(page.getByText(reportName, { exact: true })).toBeVisible();
    await page.getByTestId("submission-detail-tab-workflow").click();
    await expect(page.getByRole("heading", { name: approvalStepName })).toBeVisible();
    await expect(
      page.getByText(`${approvalGroupLabel} • Minimum approvals: 1`),
    ).toBeVisible();
  });
});
