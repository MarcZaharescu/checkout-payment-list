import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http } from "msw";
import { expect, test } from "vitest";
import { API_URL } from "@constants";
import { I18N } from "@constants/i18n";
import { server } from "@mocks/node";
import { setupMockServer } from "@test-utils/mock-server";
import {
  clearButton,
  currencies,
  currencySelect,
  openPage,
  paymentIds,
  pickCurrency,
  region,
  searchFor,
  slowAfterFirstRequest,
} from "@test-utils/payments-page";

setupMockServer();

const FIVE_USD = Array(5).fill("USD");

test("shows only USD payments from page 1 when the user picks USD on page 3, with no Search click", async () => {
  openPage("/?page=3");
  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  expect(paymentIds()).not.toContain("pay_134_1");

  await userEvent.selectOptions(currencySelect(), "USD");

  await waitFor(() => expect(currencies()).toEqual(FIVE_USD));
  expect(paymentIds()).toContain("pay_134_1");
  expect(window.location.search).toBe("?currency=USD");
});

test("shows Clear Filters with a currency, and a click resets it to Currencies", async () => {
  openPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  expect(clearButton()).not.toBeInTheDocument();
  await userEvent.selectOptions(currencySelect(), "USD");

  await userEvent.click(
    screen.getByRole("button", { name: I18N.CLEAR_FILTERS }),
  );

  expect(currencySelect()).toHaveDisplayValue(I18N.CURRENCIES_OPTION);
  await waitFor(() => expect(new Set(currencies()).size).toBeGreaterThan(1));
  expect(clearButton()).not.toBeInTheDocument();
});

test("opens /?currency=USD with USD selected and only USD payments", async () => {
  openPage("/?currency=USD");

  expect(currencySelect()).toHaveValue("USD");
  await waitFor(() => expect(currencies()).toEqual(FIVE_USD));
});

test("opens a link with an unknown currency with all payments", async () => {
  openPage("/?currency=XXX");

  expect(currencySelect()).toHaveDisplayValue(I18N.CURRENCIES_OPTION);
  await waitFor(() => expect(new Set(currencies()).size).toBeGreaterThan(1));
});

test.each([
  [
    "a search, then a currency",
    async () => {
      await searchFor("pay_134");
      await pickCurrency("USD");
    },
  ],
  [
    "a currency, then a search",
    async () => {
      await pickCurrency("USD");
      await searchFor("pay_134");
    },
  ],
])(
  "sends both filters in one request and shows only matching rows after %s",
  async (_name, applyFilters) => {
    let lastParams = new URLSearchParams();
    server.events.on("request:start", ({ request }) => {
      lastParams = new URL(request.url).searchParams;
    });
    openPage();

    await applyFilters();

    await waitFor(() => expect(paymentIds()).toEqual(["pay_134_1"]));
    expect(currencies()).toEqual(["USD"]);
    expect(lastParams.get("search")).toBe("pay_134");
    expect(lastParams.get("currency")).toBe("USD");
  },
);

test("shows the 2 EUR payments of pay_205", async () => {
  openPage();

  await searchFor("pay_205");
  await pickCurrency("EUR");

  await waitFor(() =>
    expect(paymentIds()).toEqual(["pay_205_2", "pay_205_13"]),
  );
  expect(currencies()).toEqual(["EUR", "EUR"]);
});

test("keeps the newer rows when a slow older response arrives after them", async () => {
  let olderResponseSent = false;
  server.use(
    http.get(`*${API_URL}`, async ({ request }) => {
      const { searchParams } = new URL(request.url);
      if (searchParams.get("search") && !searchParams.get("currency")) {
        await delay(300);
        olderResponseSent = true;
      }
    }),
  );
  openPage();

  await searchFor("pay_205");
  await pickCurrency("EUR");
  await waitFor(() => expect(paymentIds()).toHaveLength(2));
  expect(olderResponseSent).toBe(false);

  await waitFor(() => expect(olderResponseSent).toBe(true));
  await act(() => delay(50));

  expect(paymentIds()).toEqual(["pay_205_2", "pay_205_13"]);
});

test("is busy with the old rows after a filter change, then shows only matching rows", async () => {
  slowAfterFirstRequest();
  openPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  const firstRows = paymentIds();

  await pickCurrency("USD");

  expect(paymentIds()).toEqual(firstRows);
  expect(region()).toHaveAttribute("aria-busy", "true");
  await waitFor(() => expect(region()).toHaveAttribute("aria-busy", "false"));
  expect(currencies()).toEqual(FIVE_USD);
});
