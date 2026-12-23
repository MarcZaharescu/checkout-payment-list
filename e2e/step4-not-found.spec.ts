import { I18N } from "../src/constants/i18n";
import { expect, test } from "./fixtures";
import { openList, search } from "./payments-page";

test.use({ allowedConsoleErrors: [/status of 404/] });

test.fixme("a payment that does not exist shows a message", async ({
  page,
}) => {
  await openList(page);
  await search(page, "pay_404");

  await expect(page.getByText(I18N.PAYMENT_NOT_FOUND)).toBeVisible();
});
