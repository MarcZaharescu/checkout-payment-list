import { expect, test } from "./fixtures";
import { openList, search } from "./payments-page";

test.fixme("a search by payment ID shows that payment", async ({ page }) => {
  await openList(page);
  await search(page, "pay_134_1");

  await expect(
    page.getByRole("cell", { name: "pay_134_1", exact: true }),
  ).toBeVisible();
});
