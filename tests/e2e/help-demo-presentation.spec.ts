/**
 * Breadcrumbs: tests > e2e > help demo presentation.spec
 * Purpose: Verify the deterministic presentation runtime used for demo video capture.
 * Public contract: Covers the capture-safe route that avoids live route navigation drift.
 */
import { test, expect } from "./fixtures/actors";
import { gotoRoute } from "./support/app";

test("renders the generic standalone video studio workspace", async ({
  createActorPage,
}) => {
  const page = await createActorPage("admin");

  await page.goto("/video-studio/frontend/index.html");
  await expect(page.locator("body")).toBeVisible();

  await expect(page.getByText("Standalone Video Studio")).toBeVisible();
  await expect(page.getByText("Browser tab", { exact: true })).toBeVisible();
  await expect(page.getByText("Application window", { exact: true })).toBeVisible();
  await expect(page.getByText("Entire screen", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Start screen recording" })).toBeVisible();
  await expect(page.getByText("Voice preview", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Preview selected cue" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Preview all cues" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open clean capture surface" })).toHaveCount(0);
});

test("renders the standalone demo studio workspace", async ({
  createActorPage,
}) => {
  const page = await createActorPage("admin");

  await gotoRoute(page, "/studio/help-demo");

  await expect(page.getByText("Standalone Demo Studio")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open capture view" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Download transcript draft" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Start screen recording" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Import recorded video" })).toBeVisible();
  const transcriptEditorHeading = page.getByText("Timed transcript editor");
  await transcriptEditorHeading.scrollIntoViewIfNeeded();
  await expect(transcriptEditorHeading).toBeVisible();
  await expect(page.getByRole("button", { name: "Import WebVTT" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Import timing project" })).toBeVisible();
  await expect(page.getByText("Screenshot markup")).toBeVisible();
});

test("renders the deterministic presentation runtime without shell chrome", async ({
  createActorPage,
}) => {
  const page = await createActorPage("admin");

  await gotoRoute(page, "/studio/help-demo/capture?capture=1&presentation=1");

  await expect(page.getByTestId("presentation-runtime-ready")).toBeVisible();
  await expect(page.getByText("Master Product Presentation")).toBeVisible();
  await expect(page.getByText(/Scene 1 of/i)).toBeVisible();
  await expect(page.getByTestId("sidebar-account-trigger")).toHaveCount(0);
  await expect(page.getByTestId("genie-toggle")).toHaveCount(0);
});