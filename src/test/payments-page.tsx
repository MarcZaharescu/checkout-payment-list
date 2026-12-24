import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import type { Currency } from "@app-types/payment";
import { API_URL } from "@constants";
import { I18N } from "@constants/i18n";
import { PaymentsPage } from "@features/payments/pages/PaymentsPage";
import { server } from "@mocks/node";
import { createQueryWrapper } from "./query-wrapper";

export function openPage(url = "/") {
  window.history.replaceState(null, "", url);
  render(<PaymentsPage />, { wrapper: createQueryWrapper() });
}

export const region = () =>
  screen.getByRole("region", { name: I18N.PAGE_TITLE });
export const searchBox = () =>
  screen.getByRole("searchbox", { name: I18N.SEARCH_LABEL });
export const currencySelect = () =>
  screen.getByRole("combobox", { name: I18N.CURRENCY_FILTER_LABEL });
export const clearButton = () =>
  screen.queryByRole("button", { name: I18N.CLEAR_FILTERS });
export const previousButton = () =>
  screen.getByRole("button", { name: I18N.PREVIOUS_BUTTON });
export const nextButton = () =>
  screen.getByRole("button", { name: I18N.NEXT_BUTTON });
export const pageLabel = (page: number) =>
  screen.queryByText(`${I18N.PAGE_LABEL} ${page}`);

const columnTexts = (index: number) =>
  screen
    .queryAllByRole("row")
    .slice(1)
    .map((row) => row.children[index].textContent);
export const paymentIds = () => columnTexts(0);
export const currencies = () => columnTexts(4);

export const searchFor = (term: string) =>
  userEvent.type(searchBox(), `${term}{Enter}`);
export const pickCurrency = (currency: Currency) =>
  userEvent.selectOptions(currencySelect(), currency);

export const failNextRequest = () =>
  server.use(
    http.get(`*${API_URL}`, () => HttpResponse.error(), { once: true }),
  );

/** Records the page of each request, and makes each response after the first one slow. */
export function slowAfterFirstRequest() {
  const pages: (string | null)[] = [];
  server.use(
    http.get(`*${API_URL}`, async ({ request }) => {
      pages.push(new URL(request.url).searchParams.get("page"));
      if (pages.length > 1) await delay(100);
    }),
  );
  return pages;
}
