import { I18N } from "@constants/i18n";
import { expect, test } from "./fixtures";
import { dataRows, openList, search, searchBox } from "./payments-page";

test.use({ allowedConsoleErrors: [/status of 500/] });

test("a server error shows a message", async ({ page }) => {
  await openList(page);
  await search(page, "pay_500");

  await expect(page.getByRole("alert")).toHaveText(I18N.INTERNAL_SERVER_ERROR);
  await expect(dataRows(page)).toHaveCount(0);
  await expect(searchBox(page)).toHaveValue("pay_500");
});
