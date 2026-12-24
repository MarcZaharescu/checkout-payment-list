import { I18N } from "@constants/i18n";
import { expect, test } from "./fixtures";
import { dataRows, openList, search, searchBox } from "./payments-page";

test.use({ allowedConsoleErrors: [/status of 404/] });

test("a payment that does not exist shows a message", async ({ page }) => {
  await openList(page);
  await search(page, "pay_404");

  await expect(page.getByRole("alert")).toHaveText(I18N.PAYMENT_NOT_FOUND);
  await expect(dataRows(page)).toHaveCount(0);
  await expect(searchBox(page)).toHaveValue("pay_404");
});
