import { expect, test } from "vitest";
import { FIRST_PAGE, type PaymentQuery } from "./filters";
import { toQueryParams } from "./query";

test.each<[string, PaymentQuery, string]>([
  ["no filters", FIRST_PAGE, "page=1&pageSize=5"],
  [
    "a search",
    { ...FIRST_PAGE, search: "pay_134_1" },
    "search=pay_134_1&page=1&pageSize=5",
  ],
  [
    "a currency",
    { ...FIRST_PAGE, currency: "USD" },
    "currency=USD&page=1&pageSize=5",
  ],
  [
    "a search, a currency and page 3",
    { search: "pay_134", currency: "USD", page: 3 },
    "search=pay_134&currency=USD&page=3&pageSize=5",
  ],
  [
    "a complex query",
    { ...FIRST_PAGE, search: "id:pay_12 and currency:aud" },
    "search=pay_12&currency=AUD&page=1&pageSize=5",
  ],
  [
    "a complex query and the same currency",
    { search: "id:pay_12 AND currency:AUD", currency: "AUD", page: 2 },
    "search=pay_12&currency=AUD&page=2&pageSize=5",
  ],
])("builds the parameters for %s", (_name, query, expected) => {
  expect(toQueryParams(query).toString()).toBe(expected);
});

test("encodes a search that looks like another parameter", () => {
  const sent = new URLSearchParams(
    toQueryParams({ ...FIRST_PAGE, search: "a&currency=USD#1" }).toString(),
  );

  expect(sent.get("search")).toBe("a&currency=USD#1");
  expect(sent.has("currency")).toBe(false);
});

test.each<[string, PaymentQuery]>([
  [
    "another currency in the dropdown",
    { search: "id:pay_12 AND currency:AUD", currency: "USD", page: 1 },
  ],
  [
    "an unknown currency",
    { ...FIRST_PAGE, search: "id:pay_12 AND currency:XXX" },
  ],
])("sends a complex query as it was typed with %s", (_name, query) => {
  const params = toQueryParams(query);

  expect(params.get("search")).toBe(query.search);
  expect(params.get("currency") ?? "").toBe(query.currency);
});
