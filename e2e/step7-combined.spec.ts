import { I18N } from "../src/constants/i18n";
import { expect, test } from "./fixtures";
import {
  button,
  columnValues,
  currencyFilter,
  openList,
  searchBox,
} from "./payments-page";

test.fixme("a search and a currency filter the list together", async ({
  page,
}) => {
  await openList(page);
  const combinedRequest = page.waitForRequest((request) => {
    const { searchParams } = new URL(request.url());
    return (
      searchParams.get("search") === "pay_134" &&
      searchParams.get("currency") === "USD"
    );
  });
  await searchBox(page).fill("pay_134");
  await currencyFilter(page).selectOption("USD");
  await button(page, I18N.SEARCH_BUTTON).click();
  await combinedRequest;

  await expect
    .poll(async () => {
      const ids = await columnValues(page, I18N.TABLE_HEADER_PAYMENT_ID);
      const currencies = await columnValues(page, I18N.TABLE_HEADER_CURRENCY);
      return (
        ids.length > 0 &&
        ids.every((id) => id.includes("pay_134")) &&
        currencies.every((currency) => currency === "USD")
      );
    })
    .toBe(true);
});
