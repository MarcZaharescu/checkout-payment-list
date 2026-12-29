import { expect, test } from "vitest";
import { isComplexQuery, parseComplexQuery } from "./complex-query";

test.each([
  ["upper case AND", "id:pay_12 AND currency:AUD"],
  ["lower case", "id:pay_12 and currency:aud"],
  ["mixed case", "Id:pay_12 And Currency:Aud"],
  ["the currency first", "currency:AUD AND id:pay_12"],
])("reads the ID and the currency with %s", (_name, text) => {
  expect(parseComplexQuery(text)).toEqual({ id: "pay_12", currency: "AUD" });
});

test.each([
  ["an empty text", ""],
  ["a simple search", "pay_12"],
  ["one field", "id:pay_12"],
  ["no text after AND", "id:pay_12 AND "],
  ["no spaces around AND", "id:pay_12ANDcurrency:AUD"],
  ["no ID", "pay_12 AND currency:AUD"],
  ["an empty ID", "id: AND currency:AUD"],
  ["no currency", "id:pay_12 AND AUD"],
  ["an empty currency", "id:pay_12 AND currency:"],
  ["an unknown currency", "id:pay_12 AND currency:XXX"],
  ["an unknown field", "id:pay_12 AND status:failed"],
  ["two IDs", "id:pay_12 AND id:pay_13"],
  ["two currencies", "currency:AUD AND currency:USD"],
  ["a third part", "id:pay_12 AND currency:AUD AND status:failed"],
  ["another operator", "id:pay_12 OR currency:AUD"],
])("gives null for %s", (_name, text) => {
  expect(parseComplexQuery(text)).toBeNull();
});

test.each([
  ["id:pay_12 AND currency:AUD", true],
  ["id:pay_12 and status:failed", true],
  ["pay_12", false],
  ["id:pay_12", false],
  ["android", false],
])('for "%s", isComplexQuery is %s', (text, expected) => {
  expect(isComplexQuery(text)).toBe(expected);
});
