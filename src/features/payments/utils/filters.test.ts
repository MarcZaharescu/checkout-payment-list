import { expect, test } from "vitest";
import { hasActiveFilters } from "./filters";

test("counts a search or a currency as an active filter, and a page alone not", () => {
  expect(hasActiveFilters({ search: "pay_1", currency: "", page: 1 })).toBe(
    true,
  );
  expect(hasActiveFilters({ search: "", currency: "USD", page: 1 })).toBe(true);
  expect(hasActiveFilters({ search: "", currency: "", page: 3 })).toBe(false);
});
