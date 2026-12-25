import { afterEach, describe, expect, test, vi } from "vitest";
import { I18N } from "@constants/i18n";
import { formatAmount, formatDate } from "./format";

describe("formatAmount", () => {
  test.each([
    ["a whole amount", 250, "250.00"],
    ["one decimal", 150.5, "150.50"],
    ["two decimals", 120.75, "120.75"],
    ["zero", 0, "0.00"],
    ["the smallest amount", 0.01, "0.01"],
    ["a negative amount", -25.5, "-25.50"],
    ["a sum that is not exact in JavaScript", 0.1 + 0.2, "0.30"],
    ["a third decimal that rounds down", 10.994, "10.99"],
    ["a third decimal that rounds up to the next whole amount", 9.999, "10.00"],
    ["a large amount, with no thousands separator", 1234567.89, "1234567.89"],
  ])("formats %s: %d", (_name, amount, expected) => {
    expect(formatAmount(amount)).toBe(expected);
  });

  test.each([null, NaN, Infinity])("shows no value for %s", (amount) => {
    expect(formatAmount(amount)).toBe(I18N.EMPTY_CUSTOMER);
  });

  test.each([undefined, "250", "", {}])(
    "shows no value for %j, which breaks the API contract",
    (amount) => {
      expect(formatAmount(amount as unknown as number)).toBe(
        I18N.EMPTY_CUSTOMER,
      );
    },
  );
});

describe("formatDate", () => {
  test.each([undefined, 1713175200000, -1, {}])(
    "shows no value for %j, which breaks the API contract",
    (date) => {
      expect(formatDate(date as unknown as string)).toBe(I18N.EMPTY_CUSTOMER);
    },
  );

  test.each([
    ["null", null],
    ["an empty text", ""],
    ["a text that is not a date", "abc"],
    ["30 February", "2024-02-30T10:00:00Z"],
    ["29 February in a year with 28 days in February", "2023-02-29T10:00:00Z"],
    ["month 13", "2024-13-01T10:00:00Z"],
    ["hour 25", "2024-04-15T25:00:00Z"],
    ["a format that is not ISO 8601", "04/05/2024"],
  ])("shows no value for %s", (_name, date) => {
    expect(formatDate(date)).toBe(I18N.EMPTY_CUSTOMER);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test.each([
    [
      "the same time in UTC",
      "UTC",
      "2024-04-15T10:00:00Z",
      "15/04/2024, 10:00:00",
    ],
    [
      "one hour later in London in summer",
      "Europe/London",
      "2024-07-01T10:00:00Z",
      "01/07/2024, 11:00:00",
    ],
    [
      "the same time in London in winter",
      "Europe/London",
      "2024-01-01T10:00:00Z",
      "01/01/2024, 10:00:00",
    ],
    [
      "the day before in New York",
      "America/New_York",
      "2024-04-16T02:00:00Z",
      "15/04/2024, 22:00:00",
    ],
    [
      "the next year in Tokyo",
      "Asia/Tokyo",
      "2024-12-31T20:00:00Z",
      "01/01/2025, 05:00:00",
    ],
  ])("shows a UTC date as %s", (_name, timeZone, date, expected) => {
    vi.stubEnv("TZ", timeZone);

    expect(formatDate(date)).toBe(expected);
  });

  test.each([
    [
      "the day before the month, with zeros",
      "2024-04-05T15:07:09Z",
      "05/04/2024, 15:07:09",
    ],
    ["midnight as 00", "2024-04-16T00:00:00Z", "16/04/2024, 00:00:00"],
    ["noon as 12", "2024-04-16T12:00:00Z", "16/04/2024, 12:00:00"],
    [
      "the last second of the day",
      "2024-04-16T23:59:59Z",
      "16/04/2024, 23:59:59",
    ],
    ["a leap day", "2024-02-29T10:00:00Z", "29/02/2024, 10:00:00"],
  ])("shows %s", (_name, date, expected) => {
    vi.stubEnv("TZ", "UTC");

    expect(formatDate(date)).toBe(expected);
  });
});
