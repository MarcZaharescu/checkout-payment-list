import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { I18N } from "@constants/i18n";
import { captureLogsPerTest } from "@test-utils/capture-logs";
import { setupMockServer } from "@test-utils/mock-server";
import {
  clearButton,
  currencies,
  nextButton,
  openPage,
  pageLabel,
  paymentIds,
  pickCurrency,
  searchBox,
  searchFor,
} from "@test-utils/payments-page";

setupMockServer();
const entries = captureLogsPerTest();

test.each(["id:pay_12 AND currency:AUD", "currency:aud and id:pay_12"])(
  'shows only pay_12 for "%s", and keeps the text out of the address and the logs',
  async (query) => {
    openPage();

    await searchFor(query);

    await waitFor(() => expect(paymentIds()).toEqual(["pay_12"]));
    expect(searchBox()).toHaveValue(query);
    expect(window.location.search).toBe("");
    expect(entries.map(({ name }) => name)).toContain("payments.response");
    expect(JSON.stringify(entries)).not.toContain("pay_12");
  },
);

test.each([
  ["an unknown ID", "id:pay_999 AND currency:AUD"],
  ["an unknown currency", "id:pay_12 AND currency:XXX"],
  ["the currency of another payment", "id:pay_12 AND currency:USD"],
])(
  "shows Payment not found and keeps the text for %s",
  async (_name, query) => {
    openPage();

    await searchFor(query);

    expect(await screen.findByText(I18N.PAYMENT_NOT_FOUND)).toBeVisible();
    expect(searchBox()).toHaveValue(query);
  },
);

test("matches both the query and the currency in the dropdown", async () => {
  openPage();
  await searchFor("id:pay_12 AND currency:AUD");

  await pickCurrency("USD");
  expect(await screen.findByText(I18N.PAYMENT_NOT_FOUND)).toBeVisible();

  await pickCurrency("AUD");
  await waitFor(() => expect(paymentIds()).toEqual(["pay_12"]));
});

test("shows page 2 of the results, with nothing in the address", async () => {
  openPage();
  await searchFor("id:pay AND currency:USD");
  await waitFor(() => expect(currencies()).toEqual(Array(5).fill("USD")));
  const firstPage = paymentIds();

  await userEvent.click(nextButton());

  await waitFor(() => expect(paymentIds()).not.toEqual(firstPage));
  expect(pageLabel(2)).toBeInTheDocument();
  expect(currencies()).toEqual(Array(5).fill("USD"));
  expect(window.location.search).toBe("");
});

test("removes an earlier search from the address", async () => {
  openPage("/?search=pay_134&currency=AUD");

  await userEvent.clear(searchBox());
  await searchFor("id:pay_12 AND currency:AUD");

  await waitFor(() => expect(paymentIds()).toEqual(["pay_12"]));
  expect(window.location.search).toBe("");
});

test("shows the full list and an empty input after Clear Filters", async () => {
  openPage();
  await searchFor("id:pay_12 AND currency:AUD");
  await waitFor(() => expect(paymentIds()).toEqual(["pay_12"]));

  await userEvent.click(
    screen.getByRole("button", { name: I18N.CLEAR_FILTERS }),
  );

  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  expect(searchBox()).toHaveValue("");
  expect(clearButton()).not.toBeInTheDocument();
});
