import { expect, test } from "vitest";
import { hasActiveFilters, toQueryParams } from "./query";

test("leaves out an empty search and currency", () => {
  expect(toQueryParams({ search: "", currency: "", page: 1 }).toString()).toBe(
    "page=1&pageSize=5",
  );
});

test("builds search=pay_134_1&page=1&pageSize=5 for a search", () => {
  expect(
    toQueryParams({ search: "pay_134_1", currency: "", page: 1 }).toString(),
  ).toBe("search=pay_134_1&page=1&pageSize=5");
});

test("adds the currency to the search", () => {
  expect(
    toQueryParams({ search: "pay_134", currency: "USD", page: 1 }).toString(),
  ).toBe("search=pay_134&currency=USD&page=1&pageSize=5");
});

test("counts a search or a currency as an active filter, and a page alone not", () => {
  expect(hasActiveFilters({ search: "pay_1", currency: "", page: 1 })).toBe(
    true,
  );
  expect(hasActiveFilters({ search: "", currency: "USD", page: 1 })).toBe(true);
  expect(hasActiveFilters({ search: "", currency: "", page: 3 })).toBe(false);
});
