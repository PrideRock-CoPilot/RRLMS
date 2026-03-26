import { test, expect } from "./fixtures/actors";
import { acceptPendingAgreementIfPresent, gotoRoute } from "./support/app";

test("page walkthrough launchers can be toggled from user settings", async ({
  createActorPage,
}) => {
  const page = await createActorPage("admin");

  await gotoRoute(page, "/report-catalog");
  await acceptPendingAgreementIfPresent(page);
  await expect(page.getByTestId("page-walkthrough-launcher")).toBeVisible();

  await page.getByTestId("sidebar-account-trigger").click();
  await page.getByTestId("toggle-page-walkthrough-launchers").click();
  await expect(page.getByTestId("page-walkthrough-launcher")).toHaveCount(0);

  await gotoRoute(page, "/requests");
  await expect(page.getByTestId("page-walkthrough-launcher")).toHaveCount(0);

  await page.getByTestId("sidebar-account-trigger").click();
  await page.getByTestId("toggle-page-walkthrough-launchers").click();
  await expect(page.getByTestId("page-walkthrough-launcher")).toBeVisible();
});