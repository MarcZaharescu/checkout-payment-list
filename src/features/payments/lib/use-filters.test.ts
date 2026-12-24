import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { type LogEntry, setLogSink } from "@observability/logger";
import { useFilters } from "./use-filters";

let entries: LogEntry[] = [];

beforeEach(() => {
  entries = [];
  setLogSink((entry) => entries.push(entry));
});
afterEach(() => {
  setLogSink(() => {});
  window.history.replaceState(null, "", "/");
});

function submit(term: string) {
  const { result } = renderHook(() => useFilters());
  act(() => result.current.submitSearch(term));
  return result;
}

describe("submitSearch", () => {
  test("trims the term, goes to page 1 and writes only the search to the URL", () => {
    window.history.replaceState(null, "", "/?page=3");

    const result = submit("  pay_134_1 ");

    expect(result.current.filters).toEqual({
      search: "pay_134_1",
      currency: "",
      page: 1,
    });
    expect(window.location.search).toBe("?search=pay_134_1");
  });

  test("keeps the currency", () => {
    window.history.replaceState(null, "", "/?currency=USD");

    const result = submit("pay_1");

    expect(result.current.filters).toMatchObject({
      search: "pay_1",
      currency: "USD",
    });
  });

  test("leaves no search in the URL for a term of spaces", () => {
    window.history.replaceState(null, "", "/?search=pay_1");

    submit("   ");

    expect(window.location.href).toBe(`${window.location.origin}/`);
  });

  test("adds one history entry for a new term and none for the same term", () => {
    const before = window.history.length;

    const result = submit("pay_1");
    act(() => result.current.submitSearch("pay_1"));

    expect(window.history.length).toBe(before + 1);
  });

  test("logs the action and the page, and not the term", () => {
    submit("pay_134_1");

    expect(entries).toEqual([
      { name: "ui.filter_changed", fields: { action: "search", page: 1 } },
    ]);
  });
});

describe("selectCurrency", () => {
  test("keeps the search, goes to page 1, writes the URL and logs the action", () => {
    window.history.replaceState(null, "", "/?search=pay_1&page=3");
    const { result } = renderHook(() => useFilters());

    act(() => result.current.selectCurrency("USD"));

    expect(result.current.filters).toEqual({
      search: "pay_1",
      currency: "USD",
      page: 1,
    });
    expect(window.location.search).toBe("?search=pay_1&currency=USD");
    expect(entries).toEqual([
      { name: "ui.filter_changed", fields: { action: "currency", page: 1 } },
    ]);
  });
});

describe("clearFilters", () => {
  test("empties the filters and the URL, and logs the action", () => {
    window.history.replaceState(null, "", "/?search=pay_1&currency=USD&page=3");
    const { result } = renderHook(() => useFilters());

    act(() => result.current.clearFilters());

    expect(result.current.filters).toEqual({
      search: "",
      currency: "",
      page: 1,
    });
    expect(window.location.href).toBe(`${window.location.origin}/`);
    expect(entries).toEqual([
      { name: "ui.filter_changed", fields: { action: "clear", page: 1 } },
    ]);
  });
});

describe("goToPage", () => {
  test("keeps the filters, adds a history entry and logs the action", () => {
    window.history.replaceState(null, "", "/?search=pay_1&currency=USD");
    const before = window.history.length;
    const { result } = renderHook(() => useFilters());

    act(() => result.current.goToPage(2));

    expect(result.current.filters).toEqual({
      search: "pay_1",
      currency: "USD",
      page: 2,
    });
    expect(window.location.search).toBe("?search=pay_1&currency=USD&page=2");
    expect(window.history.length).toBe(before + 1);
    expect(entries).toEqual([
      { name: "ui.filter_changed", fields: { action: "page", page: 2 } },
    ]);
  });
});

test("restores the earlier filters when the user goes back", async () => {
  const result = submit("pay_1");

  act(() => window.history.back());

  await waitFor(() =>
    expect(result.current.filters).toEqual({
      search: "",
      currency: "",
      page: 1,
    }),
  );
});
