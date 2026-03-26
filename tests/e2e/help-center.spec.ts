/**
 * Breadcrumbs: tests > e2e > help center.spec
 * Purpose: Verify the Help Center route, live walkthrough launch, and narrated demo media contract.
 * Public contract: Covers the end-to-end Help Center experience built on deterministic dummy records and static narration assets.
 */
import { test, expect } from "./fixtures/actors";
import { acceptPendingAgreementIfPresent, gotoRoute } from "./support/app";

test("launches live walkthroughs from the Help Center and loads the narrated demo contract", async ({
  createActorPage,
}) => {
  const page = await createActorPage("admin");

  await gotoRoute(page, "/help");
  await acceptPendingAgreementIfPresent(page);
  await expect(
    page.getByRole("heading", { name: "Documentation, walkthroughs, and training" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "What is in this library" })).toBeVisible();
  await expect(page.getByText("docs/help/manuals/first-day-quick-start.md")).toHaveCount(0);

  await page.getByRole("tab", { name: "Walkthroughs" }).click();
  await expect(page.getByText("Executive Summary Overview")).toBeVisible();
  await expect(page.getByTestId("help-walkthrough-launch")).toBeVisible();

  await page.getByTestId("help-walkthrough-launch").click();
  await expect(page).toHaveURL(/training=master-cross-role-demo/);
  await expect(page).toHaveURL(/step=dashboard-start/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByText("Live walkthrough")).toBeVisible();
  await expect(page.getByText("Step 1 of 9")).toBeVisible();

  await page.getByRole("link", { name: "Next" }).click();
  await expect(page).toHaveURL(/\/requests\?/);
  await expect(page).toHaveURL(/tab=adhoc/);
  await expect(page).toHaveURL(/step=requests-intake/);
  await expect(page.getByRole("heading", { name: "Requests" })).toBeVisible();

  await gotoRoute(page, "/help");
  await page.getByRole("tab", { name: "Support SOPs" }).click();
  await expect(page.getByText("Help Program Agent Roster")).toHaveCount(0);

  await gotoRoute(page, "/help");
  await page.getByRole("tab", { name: "Narrated Demo" }).click();
  await expect(page.getByText("Master product presentation")).toBeVisible();
  await expect(page.getByTestId("help-demo-video-player")).toBeVisible();
  await expect(page.getByTestId("help-demo-captions-toggle")).toContainText("closed captions");
  await expect(page.getByTestId("help-demo-transcript-toggle")).toBeVisible();
});
