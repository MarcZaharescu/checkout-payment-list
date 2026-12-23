import { I18N } from "../src/constants/i18n";
import { expect, test } from "./fixtures";
import { dataRows, openList } from "./payments-page";

test.fixme("the list shows 5 payments and the six columns", async ({
  page,
}) => {
  await openList(page);

  await expect(dataRows(page)).toHaveCount(5);
  await expect(page.getByRole("columnheader")).toHaveText([
    I18N.TABLE_HEADER_PAYMENT_ID,
    I18N.TABLE_HEADER_DATE,
    I18N.TABLE_HEADER_AMOUNT,
    I18N.TABLE_HEADER_CUSTOMER,
    I18N.TABLE_HEADER_CURRENCY,
    I18N.TABLE_HEADER_STATUS,
  ]);
});
