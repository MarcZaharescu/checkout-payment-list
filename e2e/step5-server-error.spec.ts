import { I18N } from "../src/constants/i18n";
import { expect, test } from "./fixtures";
import { openList, search } from "./payments-page";

test.use({ allowedConsoleErrors: [/status of 500/] });

test.fixme("a server error shows a message", async ({ page }) => {
  await openList(page);
  await search(page, "pay_500");

  await expect(page.getByText(I18N.INTERNAL_SERVER_ERROR)).toBeVisible();
});
