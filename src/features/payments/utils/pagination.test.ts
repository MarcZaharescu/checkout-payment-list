import { expect, test } from "vitest";
import { PAGE_SIZE } from "@constants";
import { hasNext, hasPrevious } from "./pagination";

test.each([
  ["no payments", 1, 0, false],
  ["one payment", 1, 1, false],
  ["exactly one full page", 1, PAGE_SIZE, false],
  ["one payment more than a page", 1, PAGE_SIZE + 1, true],
  ["a page in the middle", 2, PAGE_SIZE * 3, true],
  ["the last page, not full", 2, PAGE_SIZE + 1, false],
  ["the last page, full", 3, PAGE_SIZE * 3, false],
  ["a page after the last one", 99, PAGE_SIZE * 3, false],
])(
  "%s: page %i of %i payments has a next page: %s",
  (_name, page, totalPayments, expected) => {
    expect(hasNext(page, totalPayments)).toBe(expected);
  },
);

test.each([
  [-1, false],
  [0, false],
  [1, false],
  [2, true],
  [99, true],
])("page %i has a previous page: %s", (page, expected) => {
  expect(hasPrevious(page)).toBe(expected);
});
