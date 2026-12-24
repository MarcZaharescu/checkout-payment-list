import { expect, test } from "vitest";
import { hasNext, hasPrevious } from "./pagination";

test.each([
  [1, 0, false],
  [1, 5, false],
  [1, 6, true],
  [2, 6, false],
])(
  "page %i of %i payments has a next page: %s",
  (page, totalPayments, expected) => {
    expect(hasNext(page, totalPayments)).toBe(expected);
  },
);

test.each([
  [1, false],
  [2, true],
])("page %i has a previous page: %s", (page, expected) => {
  expect(hasPrevious(page)).toBe(expected);
});
