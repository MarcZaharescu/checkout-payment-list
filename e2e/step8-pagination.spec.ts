import { I18N } from "../src/constants/i18n";
import { expect, test } from "./fixtures";
import { button, columnValues, openList } from "./payments-page";

test.fixme("Next and Previous change the page", async ({ page }) => {
  const paymentIds = () => columnValues(page, I18N.TABLE_HEADER_PAYMENT_ID);
  const previous = button(page, I18N.PREVIOUS_BUTTON);

  await openList(page);
  await expect(previous).toBeDisabled();
  const firstPage = await paymentIds();

  await button(page, I18N.NEXT_BUTTON).click();
  await expect(page.getByText(`${I18N.PAGE_LABEL} 2`)).toBeVisible();
  await expect.poll(paymentIds).not.toEqual(firstPage);
  await expect(previous).toBeEnabled();

  await previous.click();
  await expect(page.getByText(`${I18N.PAGE_LABEL} 1`)).toBeVisible();
  await expect.poll(paymentIds).toEqual(firstPage);
});
