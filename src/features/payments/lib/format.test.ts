import { describe, expect, test } from "vitest";
import { formatAmount, formatDate } from "./format";

describe("formatAmount", () => {
  test.each([
    [250, "250.00"],
    [150.5, "150.50"],
    [1234.5, "1234.50"],
    [0, "0.00"],
  ])('formats the amount %d as "%s"', (amount, expected) => {
    expect(formatAmount(amount)).toBe(expected);
  });
});

describe("formatDate", () => {
  test("formats the date as dd/MM/yyyy, HH:mm:ss in local time", () => {
    expect(formatDate("2024-04-05T15:07:09")).toBe("05/04/2024, 15:07:09");
  });
});
