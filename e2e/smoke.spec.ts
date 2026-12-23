import { I18N } from "../src/constants/i18n";
import { expect, test } from "./fixtures";

test("the page opens and shows the app title", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: I18N.APP_TITLE }),
  ).toBeVisible();
});
