import { I18N } from "../src/constants/i18n";
import { expect, test } from "./fixtures";
import { columnValues, currencyFilter, openList } from "./payments-page";

test.fixme("a currency shows only the payments in it", async ({ page }) => {
  await openList(page);
  await currencyFilter(page).selectOption("USD");

  await expect
    .poll(async () => [
      ...new Set(await columnValues(page, I18N.TABLE_HEADER_CURRENCY)),
    ])
    .toEqual(["USD"]);
});
