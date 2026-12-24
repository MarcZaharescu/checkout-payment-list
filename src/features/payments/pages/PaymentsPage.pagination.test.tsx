import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { I18N } from "@constants/i18n";
import { setupMockServer } from "@test-utils/mock-server";
import {
  currencies,
  nextButton,
  openPage,
  pageLabel,
  paymentIds,
  pickCurrency,
  previousButton,
  region,
  slowAfterFirstRequest,
} from "@test-utils/payments-page";

setupMockServer();

const FIVE_USD = Array(5).fill("USD");

test("Next shows page 2 with other rows, and Previous shows the first rows again", async () => {
  openPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  const firstRows = paymentIds();
  expect(pageLabel(1)).toBeInTheDocument();
  expect(previousButton()).toBeDisabled();

  await userEvent.click(nextButton());

  await waitFor(() => expect(paymentIds()).toContain("pay_456_1"));
  expect(paymentIds()).not.toEqual(firstRows);
  expect(pageLabel(2)).toBeInTheDocument();
  expect(previousButton()).toBeEnabled();

  await userEvent.click(previousButton());

  await waitFor(() => expect(paymentIds()).toEqual(firstRows));
  expect(pageLabel(1)).toBeInTheDocument();
});

test("keeps the old rows and is busy while the next page loads", async () => {
  slowAfterFirstRequest();
  openPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  const firstRows = paymentIds();

  await userEvent.click(nextButton());

  expect(pageLabel(2)).toBeInTheDocument();
  expect(paymentIds()).toEqual(firstRows);
  expect(region()).toHaveAttribute("aria-busy", "true");
  await waitFor(() => expect(region()).toHaveAttribute("aria-busy", "false"));
  expect(paymentIds()).toContain("pay_456_1");
});

test("a currency change on page 2 goes back to page 1", async () => {
  openPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  await userEvent.click(nextButton());
  await waitFor(() => expect(paymentIds()).toContain("pay_456_1"));

  await pickCurrency("USD");

  await waitFor(() => expect(currencies()).toEqual(FIVE_USD));
  expect(pageLabel(1)).toBeInTheDocument();
});

test("page 16 has 2 rows and Next is disabled", async () => {
  openPage("/?page=16");

  await waitFor(() => expect(paymentIds()).toHaveLength(2));
  expect(nextButton()).toBeDisabled();
  expect(previousButton()).toBeEnabled();
});

test("opens /?page=2 on page 2, and back after Next returns to it", async () => {
  openPage("/?page=2");
  await waitFor(() => expect(paymentIds()).toContain("pay_456_1"));
  const secondRows = paymentIds();

  await userEvent.click(nextButton());
  await waitFor(() => expect(paymentIds()).not.toEqual(secondRows));
  act(() => window.history.back());

  await waitFor(() => expect(paymentIds()).toEqual(secondRows));
  expect(pageLabel(2)).toBeInTheDocument();
});

test("back after Next shows page 1", async () => {
  openPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  const firstRows = paymentIds();
  await userEvent.click(nextButton());
  await waitFor(() => expect(paymentIds()).toContain("pay_456_1"));

  act(() => window.history.back());

  await waitFor(() => expect(paymentIds()).toEqual(firstRows));
  expect(pageLabel(1)).toBeInTheDocument();
});

test("opens /?page=99 with a message and a button that goes to page 1", async () => {
  openPage("/?page=99");

  expect(await screen.findByRole("status")).toHaveTextContent(
    I18N.NO_PAYMENTS_FOUND,
  );
  expect(screen.queryByRole("table")).not.toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: I18N.NEXT_BUTTON }),
  ).not.toBeInTheDocument();

  await userEvent.click(
    screen.getByRole("button", { name: I18N.GO_TO_FIRST_PAGE }),
  );

  await waitFor(() => expect(paymentIds()).toContain("pay_134_1"));
  expect(pageLabel(1)).toBeInTheDocument();
  expect(window.location.search).toBe("");
});

test("the same search from page 3 loads page 1 and does not load page 3 again", async () => {
  const pages = slowAfterFirstRequest();
  openPage("/?page=3");
  await waitFor(() => expect(paymentIds()).toHaveLength(5));

  await userEvent.click(
    screen.getByRole("button", { name: I18N.SEARCH_BUTTON }),
  );

  await waitFor(() => expect(paymentIds()).toContain("pay_134_1"));
  expect(pages).toEqual(["3", "1"]);
});
