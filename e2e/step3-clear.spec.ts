import { I18N } from "@constants/i18n";
import { expect, test } from "./fixtures";
import { button, dataRows, openList, search, searchBox } from "./payments-page";

test("Clear Filters empties the search and goes away", async ({ page }) => {
  await openList(page);
  await search(page, "pay_134_1");
  await button(page, I18N.CLEAR_FILTERS).click();

  await expect(searchBox(page)).toHaveValue("");
  await expect(button(page, I18N.CLEAR_FILTERS)).toHaveCount(0);
  await expect(searchBox(page)).toBeFocused();
  await expect(dataRows(page)).toHaveCount(5);
  await expect(page).toHaveURL("/");
});
