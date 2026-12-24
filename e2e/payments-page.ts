import type { Page } from "@playwright/test";
import { I18N } from "@constants/i18n";
import { expect } from "./fixtures";

export const searchBox = (page: Page) =>
  page.getByPlaceholder(I18N.SEARCH_PLACEHOLDER);

export const currencyFilter = (page: Page) =>
  page.getByRole("combobox", { name: I18N.CURRENCY_FILTER_LABEL });

export const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

export const dataRows = (page: Page) =>
  page.getByRole("row").filter({ has: page.getByRole("cell") });

export async function openList(page: Page) {
  await page.goto("/");
  await expect(dataRows(page).first()).toBeVisible();
}

export async function search(page: Page, text: string) {
  await searchBox(page).fill(text);
  await button(page, I18N.SEARCH_BUTTON).click();
}

/** The text of each cell below a header. */
export async function columnValues(page: Page, header: string) {
  await expect(dataRows(page).first()).toBeVisible();
  const headers = await page.getByRole("columnheader").allTextContents();
  const index = headers.findIndex((text) => text.trim() === header);
  if (index === -1) throw new Error(`No column "${header}"`);
  return dataRows(page)
    .locator(`td:nth-child(${index + 1})`)
    .allTextContents();
}
