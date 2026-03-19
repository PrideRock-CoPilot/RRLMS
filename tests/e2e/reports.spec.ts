import { test, expect } from "./fixtures/actors";
import { gotoRoute } from "./support/app";

test("keeps multi-select filters stable and exports reports", async ({
  createActorPage,
}) => {
  const page = await createActorPage("admin");

  await gotoRoute(page, "/reports");
  await expect(
    page.getByRole("heading", { name: "Submission Status Overview" }),
  ).toBeVisible();
  const initialCheckboxCount = await page.getByRole("checkbox").count();

  await page.getByRole("checkbox", { name: "Medicaid" }).check();
  await expect(page.getByText("1 filter active")).toBeVisible();
  await expect
    .poll(async () => page.getByRole("checkbox").count())
    .toBe(initialCheckboxCount);

  await page.getByRole("checkbox", { name: "MN" }).check();
  await expect(page.getByText("2 filters active")).toBeVisible();
  await expect
    .poll(async () => page.getByRole("checkbox").count())
    .toBe(initialCheckboxCount);

  await page
    .getByRole("button", { name: "Compliance Performance" })
    .click();
  await expect(page.getByText("Performance metrics for regulatory compliance")).toBeVisible();

  const exportDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "CSV" }).click();
  expect((await exportDownload).suggestedFilename()).toContain(".csv");
});
