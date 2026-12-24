import { expect, test } from "vitest";
import { hasActiveFilters, toQueryParams } from "./query";

test("leaves out an empty search", () => {
  expect(toQueryParams({ search: "", page: 1 }).toString()).toBe(
    "page=1&pageSize=5",
  );
});

test("builds search=pay_134_1&page=1&pageSize=5 for a search", () => {
  expect(toQueryParams({ search: "pay_134_1", page: 1 }).toString()).toBe(
    "search=pay_134_1&page=1&pageSize=5",
  );
});

test("counts a search as an active filter, and a page alone not", () => {
  expect(hasActiveFilters({ search: "pay_1", page: 1 })).toBe(true);
  expect(hasActiveFilters({ search: "", page: 3 })).toBe(false);
});
