import { API_URL } from "@constants";
import { I18N } from "@constants/i18n";
import { expect, test } from "./fixtures";
import { button, columnValues, dataRows, openList } from "./payments-page";

test("the list shows 5 payments and the six columns", async ({ page }) => {
  const firstRequest = page.waitForRequest(
    (request) => new URL(request.url()).pathname === API_URL,
  );
  await openList(page);

  const request = await firstRequest;
  expect(request.method()).toBe("GET");
  expect(Object.fromEntries(new URL(request.url()).searchParams)).toEqual({
    page: "1",
    pageSize: "5",
  });

  await expect(dataRows(page)).toHaveCount(5);
  await expect(page.locator('th[scope="col"]')).toHaveText([
    I18N.TABLE_HEADER_PAYMENT_ID,
    I18N.TABLE_HEADER_DATE,
    I18N.TABLE_HEADER_AMOUNT,
    I18N.TABLE_HEADER_CUSTOMER,
    I18N.TABLE_HEADER_CURRENCY,
    I18N.TABLE_HEADER_STATUS,
  ]);
});

test("amounts, dates and statuses are readable", async ({ page }) => {
  await openList(page);

  const formats: [header: string, format: RegExp][] = [
    [I18N.TABLE_HEADER_AMOUNT, /^\d+\.\d{2}$/],
    [I18N.TABLE_HEADER_DATE, /^\d{2}\/\d{2}\/\d{4}, \d{2}:\d{2}:\d{2}$/],
    [I18N.TABLE_HEADER_STATUS, /\S/],
  ];
  for (const [header, format] of formats) {
    const values = await columnValues(page, header);
    expect(values, header).toHaveLength(5);
    for (const value of values) expect(value, header).toMatch(format);
  }
});

test("a narrow screen scrolls the table, not the page", async ({
  page,
  viewport,
}) => {
  test.skip(viewport?.width !== 375, "The table fits on a wide screen");
  await openList(page);

  const pageOverflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(pageOverflow).toBe(0);

  const scroller = page.getByRole("group", { name: I18N.PAGE_TITLE });
  await button(page, I18N.SEARCH_BUTTON).focus();
  await page.keyboard.press("Tab");
  await expect(scroller).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(() => scroller.evaluate((element) => element.scrollLeft))
    .toBeGreaterThan(0);
});
