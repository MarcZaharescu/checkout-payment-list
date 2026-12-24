import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { I18N } from "@constants/i18n";
import { setupMockServer } from "@test-utils/mock-server";
import {
  failNextRequest,
  openPage,
  paymentIds,
  searchBox,
} from "@test-utils/payments-page";

setupMockServer();

test.each([
  ["pay_404", I18N.PAYMENT_NOT_FOUND],
  ["zzz", I18N.PAYMENT_NOT_FOUND],
  ["pay_500", I18N.INTERNAL_SERVER_ERROR],
  ["401", I18N.SOMETHING_WENT_WRONG],
])(
  "after a search for %s shows the alert %s and no table, and keeps the term",
  async (term, message) => {
    openPage();
    await waitFor(() => expect(paymentIds()).toHaveLength(5));

    await userEvent.type(searchBox(), `${term}{Enter}`);

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(searchBox()).toHaveValue(term);
  },
);

test.each([
  [
    "a new search",
    async () => {
      await userEvent.clear(searchBox());
      await userEvent.type(searchBox(), "pay_134_1{Enter}");
    },
    1,
  ],
  [
    "Clear Filters",
    () =>
      userEvent.click(screen.getByRole("button", { name: I18N.CLEAR_FILTERS })),
    5,
  ],
])(
  "replaces the alert with payments after %s",
  async (_name, recover, count) => {
    openPage("/?search=pay_404");
    await screen.findByRole("alert");

    await recover();

    await waitFor(() => expect(paymentIds()).toHaveLength(count));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  },
);

test("shows Something went wrong for a network error, and a new search still works", async () => {
  failNextRequest();
  openPage();

  expect(await screen.findByRole("alert")).toHaveTextContent(
    I18N.SOMETHING_WENT_WRONG,
  );
  expect(screen.queryByRole("table")).not.toBeInTheDocument();

  await userEvent.type(searchBox(), "pay_134_1{Enter}");

  await waitFor(() => expect(paymentIds()).toEqual(["pay_134_1"]));
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test.each([
  ["", 5],
  ["pay_134_1", 1],
])(
  "loads again when the user searches for the same term '%s' after an error",
  async (term, count) => {
    failNextRequest();
    openPage(`/?search=${term}`);
    await screen.findByRole("alert");

    await userEvent.click(
      screen.getByRole("button", { name: I18N.SEARCH_BUTTON }),
    );

    await waitFor(() => expect(paymentIds()).toHaveLength(count));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  },
);

test("shows no pagination with an error", async () => {
  openPage("/?search=pay_500");

  await screen.findByRole("alert");

  expect(
    screen.queryByRole("button", { name: I18N.NEXT_BUTTON }),
  ).not.toBeInTheDocument();
});
