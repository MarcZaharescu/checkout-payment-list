import { describe, expect, test } from "vitest";
import { parseFilters } from "./filters-url";

describe("parseFilters", () => {
  test("reads the search, without spaces around it, the currency and the page", () => {
    expect(parseFilters("?search=%20pay_1%20&currency=USD&page=3")).toEqual({
      search: "pay_1",
      currency: "USD",
      page: 3,
    });
  });

  test.each(["", "0", "-1", "1.5", "abc", "Infinity", "9".repeat(20)])(
    'uses page 1 for the page "%s"',
    (page) => {
      expect(parseFilters(`?page=${page}`).page).toBe(1);
    },
  );

  test.each(["", "XXX", "usd", "USD,EUR"])(
    'ignores the unknown currency "%s"',
    (currency) => {
      expect(parseFilters(`?currency=${currency}`).currency).toBe("");
    },
  );

  test("keeps a search of 100 characters and drops one of 101", () => {
    expect(parseFilters(`?search=${"a".repeat(100)}`).search).toHaveLength(100);
    expect(parseFilters(`?search=${"a".repeat(101)}`).search).toBe("");
  });
});
