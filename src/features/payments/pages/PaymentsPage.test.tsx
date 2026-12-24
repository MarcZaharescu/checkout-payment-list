import "@testing-library/jest-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { afterAll, afterEach, beforeAll, expect, test } from "vitest";
import { API_URL } from "@constants";
import { I18N } from "@constants/i18n";
import { server } from "@mocks/node";
import { PaymentsPage } from "./PaymentsPage";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  server.events.removeAllListeners();
  window.history.replaceState(null, "", "/");
});
afterAll(() => server.close());

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <PaymentsPage />
    </QueryClientProvider>,
  );
}

test("has aria-busy=true and no table while it loads, then aria-busy=false and 5 payments", async () => {
  server.use(
    http.get(`*${API_URL}`, async () => {
      await delay(100);
    }),
  );
  renderPage();

  const region = screen.getByRole("region", { name: I18N.PAGE_TITLE });
  expect(region).toHaveAttribute("aria-busy", "true");
  expect(screen.queryByRole("table")).not.toBeInTheDocument();

  await waitFor(() => expect(region).toHaveAttribute("aria-busy", "false"));
  expect(screen.getAllByRole("row")).toHaveLength(6);
  expect(screen.getByRole("cell", { name: "pay_134_1" })).toBeInTheDocument();
});

const searchBox = () =>
  screen.getByRole("searchbox", { name: I18N.SEARCH_LABEL });
const paymentIds = () =>
  screen
    .queryAllByRole("row")
    .slice(1)
    .map((row) => row.firstElementChild?.textContent);

test.each([
  [
    "a click on Search",
    () =>
      userEvent.click(screen.getByRole("button", { name: I18N.SEARCH_BUTTON })),
  ],
  ["Enter in the input", () => userEvent.type(searchBox(), "{Enter}")],
])("shows only pay_134_1 after %s", async (_name, submit) => {
  renderPage();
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
  renderPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));

  await userEvent.type(searchBox(), "pay_134_1");
  await act(() => delay(50));

  expect(requests).toBe(1);
  expect(paymentIds()).toHaveLength(5);
});

test("opens /?search=pay_134_1 with that payment and the term in the input", async () => {
  window.history.replaceState(null, "", "/?search=pay_134_1");
  renderPage();

  expect(searchBox()).toHaveValue("pay_134_1");
  await waitFor(() => expect(paymentIds()).toEqual(["pay_134_1"]));
});

test("shows the full list and an empty input when the user goes back after a search", async () => {
  renderPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  await userEvent.type(searchBox(), "pay_134_1{Enter}");
  await waitFor(() => expect(paymentIds()).toEqual(["pay_134_1"]));

  act(() => window.history.back());

  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  expect(searchBox()).toHaveValue("");
});

const clearButton = () =>
  screen.queryByRole("button", { name: I18N.CLEAR_FILTERS });

test("shows Clear Filters only after a submit, and a click brings back the full list", async () => {
  renderPage();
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

test.each([
  ["pay_404", I18N.PAYMENT_NOT_FOUND],
  ["zzz", I18N.PAYMENT_NOT_FOUND],
  ["pay_500", I18N.INTERNAL_SERVER_ERROR],
  ["401", I18N.SOMETHING_WENT_WRONG],
])(
  "after a search for %s shows the alert %s and no table, and keeps the term",
  async (term, message) => {
    renderPage();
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
    window.history.replaceState(null, "", "/?search=pay_404");
    renderPage();
    await screen.findByRole("alert");

    await recover();

    await waitFor(() => expect(paymentIds()).toHaveLength(count));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  },
);

const failNextRequest = () =>
  server.use(
    http.get(`*${API_URL}`, () => HttpResponse.error(), { once: true }),
  );

test("shows Something went wrong for a network error, and a new search still works", async () => {
  failNextRequest();
  renderPage();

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
    window.history.replaceState(null, "", `/?search=${term}`);
    failNextRequest();
    renderPage();
    await screen.findByRole("alert");

    await userEvent.click(
      screen.getByRole("button", { name: I18N.SEARCH_BUTTON }),
    );

    await waitFor(() => expect(paymentIds()).toHaveLength(count));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  },
);

const currencySelect = () =>
  screen.getByRole("combobox", { name: I18N.CURRENCY_FILTER_LABEL });
const currencies = () =>
  screen
    .queryAllByRole("row")
    .slice(1)
    .map((row) => row.children[4].textContent);
const FIVE_USD = Array(5).fill("USD");

test("shows only USD payments from page 1 when the user picks USD on page 3, with no Search click", async () => {
  window.history.replaceState(null, "", "/?page=3");
  renderPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  expect(paymentIds()).not.toContain("pay_134_1");

  await userEvent.selectOptions(currencySelect(), "USD");

  await waitFor(() => expect(currencies()).toEqual(FIVE_USD));
  expect(paymentIds()).toContain("pay_134_1");
  expect(window.location.search).toBe("?currency=USD");
});

test("shows Clear Filters with a currency, and a click resets it to Currencies", async () => {
  renderPage();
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
  window.history.replaceState(null, "", "/?currency=USD");
  renderPage();

  expect(currencySelect()).toHaveValue("USD");
  await waitFor(() => expect(currencies()).toEqual(FIVE_USD));
});

test("opens a link with an unknown currency with all payments", async () => {
  window.history.replaceState(null, "", "/?currency=XXX");
  renderPage();

  expect(currencySelect()).toHaveDisplayValue(I18N.CURRENCIES_OPTION);
  await waitFor(() => expect(new Set(currencies()).size).toBeGreaterThan(1));
});

const searchFor = (term: string) =>
  userEvent.type(searchBox(), `${term}{Enter}`);
const pickCurrency = (currency: string) =>
  userEvent.selectOptions(currencySelect(), currency);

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
    renderPage();

    await applyFilters();

    await waitFor(() => expect(paymentIds()).toEqual(["pay_134_1"]));
    expect(currencies()).toEqual(["USD"]);
    expect(lastParams.get("search")).toBe("pay_134");
    expect(lastParams.get("currency")).toBe("USD");
  },
);

test("shows the 2 EUR payments of pay_205", async () => {
  renderPage();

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
  renderPage();

  await searchFor("pay_205");
  await pickCurrency("EUR");
  await waitFor(() => expect(paymentIds()).toHaveLength(2));
  expect(olderResponseSent).toBe(false);

  await waitFor(() => expect(olderResponseSent).toBe(true));
  await act(() => delay(50));

  expect(paymentIds()).toEqual(["pay_205_2", "pay_205_13"]);
});

const previousButton = () =>
  screen.getByRole("button", { name: I18N.PREVIOUS_BUTTON });
const nextButton = () => screen.getByRole("button", { name: I18N.NEXT_BUTTON });
const pageLabel = (page: number) =>
  screen.queryByText(`${I18N.PAGE_LABEL} ${page}`);
const region = () => screen.getByRole("region", { name: I18N.PAGE_TITLE });

/** Counts the requests for each page, and makes each response after the first one slow. */
function slowAfterFirstRequest() {
  const pages: (string | null)[] = [];
  server.use(
    http.get(`*${API_URL}`, async ({ request }) => {
      pages.push(new URL(request.url).searchParams.get("page"));
      if (pages.length > 1) await delay(100);
    }),
  );
  return pages;
}

test("Next shows page 2 with other rows, and Previous shows the first rows again", async () => {
  renderPage();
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
  renderPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  const firstRows = paymentIds();

  await userEvent.click(nextButton());

  expect(pageLabel(2)).toBeInTheDocument();
  expect(paymentIds()).toEqual(firstRows);
  expect(region()).toHaveAttribute("aria-busy", "true");
  await waitFor(() => expect(region()).toHaveAttribute("aria-busy", "false"));
  expect(paymentIds()).toContain("pay_456_1");
});

test("is busy with the old rows after a filter change, then shows only matching rows", async () => {
  slowAfterFirstRequest();
  renderPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  const firstRows = paymentIds();

  await pickCurrency("USD");

  expect(paymentIds()).toEqual(firstRows);
  expect(region()).toHaveAttribute("aria-busy", "true");
  await waitFor(() => expect(region()).toHaveAttribute("aria-busy", "false"));
  expect(currencies()).toEqual(FIVE_USD);
});

test("a currency change on page 2 goes back to page 1", async () => {
  renderPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  await userEvent.click(nextButton());
  await waitFor(() => expect(paymentIds()).toContain("pay_456_1"));

  await pickCurrency("USD");

  await waitFor(() => expect(currencies()).toEqual(FIVE_USD));
  expect(pageLabel(1)).toBeInTheDocument();
});

test("page 16 has 2 rows and Next is disabled", async () => {
  window.history.replaceState(null, "", "/?page=16");
  renderPage();

  await waitFor(() => expect(paymentIds()).toHaveLength(2));
  expect(nextButton()).toBeDisabled();
  expect(previousButton()).toBeEnabled();
});

test("opens /?page=2 on page 2, and back after Next returns to it", async () => {
  window.history.replaceState(null, "", "/?page=2");
  renderPage();
  await waitFor(() => expect(paymentIds()).toContain("pay_456_1"));
  const secondRows = paymentIds();

  await userEvent.click(nextButton());
  await waitFor(() => expect(paymentIds()).not.toEqual(secondRows));
  act(() => window.history.back());

  await waitFor(() => expect(paymentIds()).toEqual(secondRows));
  expect(pageLabel(2)).toBeInTheDocument();
});

test("back after Next shows page 1", async () => {
  renderPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));
  const firstRows = paymentIds();
  await userEvent.click(nextButton());
  await waitFor(() => expect(paymentIds()).toContain("pay_456_1"));

  act(() => window.history.back());

  await waitFor(() => expect(paymentIds()).toEqual(firstRows));
  expect(pageLabel(1)).toBeInTheDocument();
});

test("opens /?page=99 with a message and a button that goes to page 1", async () => {
  window.history.replaceState(null, "", "/?page=99");
  renderPage();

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

test("shows no pagination with an error", async () => {
  window.history.replaceState(null, "", "/?search=pay_500");
  renderPage();

  await screen.findByRole("alert");

  expect(
    screen.queryByRole("button", { name: I18N.NEXT_BUTTON }),
  ).not.toBeInTheDocument();
});

test("the same search from page 3 loads page 1 and does not load page 3 again", async () => {
  const pages = slowAfterFirstRequest();
  window.history.replaceState(null, "", "/?page=3");
  renderPage();
  await waitFor(() => expect(paymentIds()).toHaveLength(5));

  await userEvent.click(
    screen.getByRole("button", { name: I18N.SEARCH_BUTTON }),
  );

  await waitFor(() => expect(paymentIds()).toContain("pay_134_1"));
  expect(pages).toEqual(["3", "1"]);
});
