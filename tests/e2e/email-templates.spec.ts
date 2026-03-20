/**
 * Breadcrumbs: tests > e2e > email templates.spec
 * Purpose: Implement the email templates.spec module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import type { Page } from "@playwright/test";

import { test, expect } from "./fixtures/actors";
import { gotoRoute, uniqueValue } from "./support/app";

test("creates, edits, duplicates, defaults, previews, exports, and deletes email templates", async ({
  createActorPage,
}) => {
  test.slow();

  const templateName = uniqueValue("Playwright Template");
  const updatedSubject = `${templateName} Updated Subject`;
  const copyName = `${templateName} (Copy)`;

  const page = await createActorPage("admin");
  await gotoRoute(page, "/admin/email-templates");

  await page.getByRole("button", { name: "Create Template" }).click();
  await page.getByPlaceholder("Template Name").fill(templateName);
  await page.getByRole("button", { name: "Settings" }).click();
  await subjectInput(page).fill(`Approval Request: ${templateName}`);
  await page.getByRole("button", { name: "Professional" }).click();

  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByRole("heading", { name: "Email Preview" })).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();

  const exportDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export" }).click();
  const exportedHtml = await exportDownload;
  expect(exportedHtml.suggestedFilename()).toContain(".html");

  await page.getByRole("button", { name: "Save Template" }).click();
  await expect(page.getByText("Email template created successfully.")).toBeVisible();

  await page
    .getByPlaceholder("Search templates by name or subject...")
    .fill(templateName);
  await templateCardByName(page, templateName)
    .getByRole("button", { name: "Edit" })
    .click();

  await page.getByRole("button", { name: "Settings" }).click();
  await subjectInput(page).fill(updatedSubject);
  await page.getByRole("button", { name: "Save Template" }).click();
  await expect(page.getByText("Email template updated successfully.")).toBeVisible();
  await expect(templateCardByName(page, templateName)).toContainText(updatedSubject);

  await templateCardByName(page, templateName)
    .getByTitle("Duplicate template")
    .click();
  await expect(
    page.getByText("Email template duplicated successfully."),
  ).toBeVisible();

  await page
    .getByPlaceholder("Search templates by name or subject...")
    .fill(copyName);
  await expect(templateCardByName(page, copyName)).toBeVisible();
  await templateCardByName(page, copyName)
    .getByTitle("Set as default")
    .click();
  await expect(
    page.getByText(`"${copyName}" is now the default email template.`),
  ).toBeVisible();

  await page
    .getByPlaceholder("Search templates by name or subject...")
    .fill(templateName);
  page.once("dialog", (dialog) => dialog.accept());
  await templateCardByName(page, templateName)
    .getByTitle("Delete template")
    .click();
  await expect(
    page.getByText("Email template deleted successfully."),
  ).toBeVisible();
  await expect(templateCardByName(page, templateName)).toHaveCount(0);
});

function templateCardByName(page: Page, name: string) {
  return page
    .locator('[data-testid^="email-template-card-"]')
    .filter({ has: page.getByText(name, { exact: true }) })
    .first();
}

function subjectInput(page: Page) {
  return page
    .locator("label", { hasText: "Email Subject" })
    .locator("..")
    .locator("input")
    .first();
}
