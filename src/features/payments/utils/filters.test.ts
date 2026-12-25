import { describe, expect, test } from "vitest";
import { CURRENCIES } from "@constants";
import { hasActiveFilters, parseCurrency } from "./filters";

describe("parseCurrency", () => {
  test.each(CURRENCIES)("keeps the known currency %s", (code) => {
    expect(parseCurrency(code)).toBe(code);
  });

  test.each(["", "XXX", "usd", " USD", "USD,EUR", "US"])(
    'turns "%s" into no currency',
    (text) => {
      expect(parseCurrency(text)).toBe("");
    },
  );
});

describe("hasActiveFilters", () => {
  test.each([
    ["a search", { search: "pay_1", currency: "" }, true],
    ["a currency", { search: "", currency: "USD" }, true],
    ["a search and a currency", { search: "pay_1", currency: "USD" }, true],
    ["no search and no currency", { search: "", currency: "" }, false],
  ] as const)("with %s: %j is %s", (_name, filters, expected) => {
    expect(hasActiveFilters(filters)).toBe(expected);
  });
});
