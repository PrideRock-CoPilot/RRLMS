/**
 * Breadcrumbs: tests > e2e > help demo fullscreen.spec
 * Purpose: Verify the immersive Help Center demo route runs without the normal shell chrome.
 * Public contract: Covers the end-to-end fullscreen demo surface used for department showcases.
 */
import { test, expect } from "./fixtures/actors";
import { acceptPendingAgreementIfPresent, gotoRoute } from "./support/app";

test("renders the immersive full-screen demo without sidebar chrome", async ({
  createActorPage,
}) => {
  const page = await createActorPage("admin");

  await gotoRoute(page, "/help/demo/fullscreen");
  await acceptPendingAgreementIfPresent(page);

  await expect(page.getByRole("heading", { name: "Master product presentation" })).toBeVisible();
  await expect(page.getByText("End-to-end demo")).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to Help Center" })).toBeVisible();
  await expect(page.getByTestId("help-demo-video-player")).toBeVisible();
  await expect(page.getByTestId("help-demo-captions-toggle")).toBeVisible();
  await expect(page.getByTestId("sidebar-account-trigger")).toHaveCount(0);
  await expect(page.getByTestId("genie-toggle")).toHaveCount(0);
});
