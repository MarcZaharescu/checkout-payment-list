import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { MAX_SEARCH_LENGTH } from "@constants";
import { FIRST_PAGE, type PaymentQuery } from "./filters";
import { parseFilters, pushFiltersIfChanged, readFilters } from "./filters-url";

const openUrl = (url: string) => window.history.replaceState(null, "", url);
const currentUrl = () => window.location.pathname + window.location.search;

afterEach(() => openUrl("/"));

describe("parseFilters", () => {
  test("reads the search, without spaces around it, the currency and the page", () => {
    expect(parseFilters("?search=%20pay_1%20&currency=USD&page=3")).toEqual({
      search: "pay_1",
      currency: "USD",
      page: 3,
    });
  });

  test.each(["", "?", "?other=1", "?search=&currency=&page="])(
    'gives the first page with no filters for "%s"',
    (queryString) => {
      expect(parseFilters(queryString)).toEqual(FIRST_PAGE);
    },
  );

  test("keeps the valid values when another value is wrong", () => {
    expect(parseFilters("?search=pay_1&currency=XXX&page=-1")).toEqual({
      search: "pay_1",
      currency: "",
      page: 1,
    });
  });

  test("uses the first value when a parameter is there twice", () => {
    expect(
      parseFilters(
        "?search=a&search=b&currency=USD&currency=EUR&page=2&page=3",
      ),
    ).toEqual({ search: "a", currency: "USD", page: 2 });
  });

  test.each([
    "",
    "0",
    "-1",
    "1.5",
    "abc",
    "2abc",
    "NaN",
    "Infinity",
    "9".repeat(20),
  ])('uses page 1 for the page "%s"', (page) => {
    expect(parseFilters(`?page=${page}`).page).toBe(1);
  });

  test.each(["", "XXX", "usd", "USD,EUR"])(
    'ignores the unknown currency "%s"',
    (currency) => {
      expect(parseFilters(`?currency=${currency}`).currency).toBe("");
    },
  );

  test.each([
    ["only spaces", "%20%20", ""],
    ["a plus sign as a space", "pay+1", "pay 1"],
    ["an encoded & and =", "a%26currency%3DUSD", "a&currency=USD"],
    ["a broken encoding", "%E0%A4%A", "\uFFFD%A"],
  ])("reads a search with %s", (_name, encoded, expected) => {
    expect(parseFilters(`?search=${encoded}`)).toEqual({
      ...FIRST_PAGE,
      search: expected,
    });
  });

  test("keeps a search of the maximum length and drops a longer one", () => {
    const longest = "a".repeat(MAX_SEARCH_LENGTH);

    expect(parseFilters(`?search=${longest}`).search).toBe(longest);
    expect(parseFilters(`?search=${longest}a`).search).toBe("");
  });

  test("does not count the spaces around a search in its length", () => {
    const longest = "a".repeat(MAX_SEARCH_LENGTH);

    expect(parseFilters(`?search=%20${longest}%20`).search).toBe(longest);
  });
});

describe("readFilters", () => {
  test("reads the filters of the current URL", () => {
    openUrl("/?search=pay_1&currency=EUR&page=2");

    expect(readFilters()).toEqual({
      search: "pay_1",
      currency: "EUR",
      page: 2,
    });
  });

  test("gives the first page with no filters for a URL with no query", () => {
    expect(readFilters()).toEqual(FIRST_PAGE);
  });
});

describe("pushFiltersIfChanged", () => {
  let entriesBefore: number;
  const newEntries = () => window.history.length - entriesBefore;
  beforeEach(() => {
    entriesBefore = window.history.length;
  });

  test.each<[string, PaymentQuery, string]>([
    ["a search", { ...FIRST_PAGE, search: "pay_1" }, "/?search=pay_1"],
    ["a currency", { ...FIRST_PAGE, currency: "USD" }, "/?currency=USD"],
    ["page 2", { ...FIRST_PAGE, page: 2 }, "/?page=2"],
    [
      "all values",
      { search: "pay_1", currency: "USD", page: 2 },
      "/?search=pay_1&currency=USD&page=2",
    ],
  ])("writes %s to the URL as one history entry", (_name, query, url) => {
    pushFiltersIfChanged(query);

    expect(currentUrl()).toBe(url);
    expect(newEntries()).toBe(1);
  });

  test("removes the query and keeps the path for the first page with no filters", () => {
    openUrl("/payments?search=pay_1&page=2");

    pushFiltersIfChanged(FIRST_PAGE);

    expect(currentUrl()).toBe("/payments");
    expect(newEntries()).toBe(1);
  });

  test.each([
    ["the same URL", "/?search=pay_1&currency=USD"],
    ["another order", "/?currency=USD&search=pay_1"],
    ["page 1 in the URL", "/?search=pay_1&currency=USD&page=1"],
    ["an unknown parameter", "/?search=pay_1&currency=USD&other=1"],
  ])("adds no history entry for the same filters with %s", (_name, url) => {
    openUrl(url);

    pushFiltersIfChanged({ search: "pay_1", currency: "USD", page: 1 });

    expect(currentUrl()).toBe(url);
    expect(newEntries()).toBe(0);
  });

  test.each(["a&currency=USD", "a=b#c", "50% + 1", "é 支付 💳"])(
    'reads back the search "%s" as it was written',
    (search) => {
      pushFiltersIfChanged({ ...FIRST_PAGE, search });

      expect(readFilters()).toEqual({ ...FIRST_PAGE, search });
    },
  );
});
