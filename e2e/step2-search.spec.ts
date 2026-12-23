import { expect, test } from "./fixtures";
import { dataRows, openList, search, searchBox } from "./payments-page";

test("a search by payment ID shows that payment", async ({ page }) => {
  await openList(page);
  await search(page, "pay_134_1");

  await expect(dataRows(page)).toHaveCount(1);
  await expect(
    page.getByRole("cell", { name: "pay_134_1", exact: true }),
  ).toBeVisible();
});

test("Enter searches, and refresh, back and forward keep the search in step", async ({
  page,
}) => {
  await openList(page);
  await searchBox(page).fill("pay_134_1");
  await searchBox(page).press("Enter");
  await expect(dataRows(page)).toHaveCount(1);
  await expect(page).toHaveURL("/?search=pay_134_1");
  await expect(searchBox(page)).toBeFocused();

  await page.reload();
  await expect(dataRows(page)).toHaveCount(1);
  await expect(searchBox(page)).toHaveValue("pay_134_1");

  await page.goBack();
  await expect(dataRows(page)).toHaveCount(5);
  await expect(searchBox(page)).toHaveValue("");

  await page.goForward();
  await expect(dataRows(page)).toHaveCount(1);
  await expect(searchBox(page)).toHaveValue("pay_134_1");
});
