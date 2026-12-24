import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay } from "msw";
import { expect, test } from "vitest";
import { I18N } from "@constants/i18n";
import { server } from "@mocks/node";
import { setupMockServer } from "@test-utils/mock-server";
import {
  clearButton,
  openPage,
  paymentIds,
  searchBox,
} from "@test-utils/payments-page";

setupMockServer();

test.each([
  [
    "a click on Search",
    () =>
      userEvent.click(screen.getByRole("button", { name: I18N.SEARCH_BUTTON })),
  ],
  ["Enter in the input", () => userEvent.type(searchBox(), "{Enter}")],
])("shows only pay_134_1 after %s", async (_name, submit) => {
  openPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));

  await userEvent.type(searchBox(), "pay_134_1");
  await submit();

  await waitFor(() => expect(paymentIds()).toEqual(["pay_134_1"]));
});

test("sends no request while the user types", async () => {
  let requests = 0;
  server.events.on("request:start", () => {
    requests += 1;
  });
  openPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));

  await userEvent.type(searchBox(), "pay_134_1");
  await act(() => delay(50));

  expect(requests).toBe(1);
  expect(paymentIds()).toHaveLength(5);
});

test("opens /?search=pay_134_1 with that payment and the term in the input", async () => {
  openPage("/?search=pay_134_1");

  expect(searchBox()).toHaveValue("pay_134_1");
  await waitFor(() => expect(paymentIds()).toEqual(["pay_134_1"]));
});

test("shows the full list and an empty input when the user goes back after a search", async () => {
  openPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  await userEvent.type(searchBox(), "pay_134_1{Enter}");
  await waitFor(() => expect(paymentIds()).toEqual(["pay_134_1"]));

  act(() => window.history.back());

  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  expect(searchBox()).toHaveValue("");
});

test("shows Clear Filters only after a submit, and a click brings back the full list", async () => {
  openPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  expect(clearButton()).not.toBeInTheDocument();

  await userEvent.type(searchBox(), "pay_134_1");
  expect(clearButton()).not.toBeInTheDocument();

  await userEvent.type(searchBox(), "{Enter}");
  await waitFor(() => expect(paymentIds()).toEqual(["pay_134_1"]));

  await userEvent.click(
    screen.getByRole("button", { name: I18N.CLEAR_FILTERS }),
  );

  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  expect(searchBox()).toHaveValue("");
  expect(searchBox()).toHaveFocus();
  expect(clearButton()).not.toBeInTheDocument();
  expect(window.location.search).toBe("");
});
