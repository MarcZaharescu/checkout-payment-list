import { expect, test } from "vitest";
import { hasActiveFilters } from "./filters";

test("has active filters with a search or a currency, and none without them", () => {
  expect(hasActiveFilters({ search: "pay_1", currency: "" })).toBe(true);
  expect(hasActiveFilters({ search: "", currency: "USD" })).toBe(true);
  expect(hasActiveFilters({ search: "", currency: "" })).toBe(false);
});
