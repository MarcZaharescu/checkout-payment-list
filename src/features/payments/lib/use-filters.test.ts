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
  act(() => result.current.setDraft(term));
  act(() => result.current.submitSearch());
  return result;
}

describe("submitSearch", () => {
  test("trims the term, goes to page 1 and writes only the search to the URL", () => {
    window.history.replaceState(null, "", "/?page=3");

    const result = submit("  pay_134_1 ");

    expect(result.current.filters).toEqual({ search: "pay_134_1", page: 1 });
    expect(result.current.draft).toBe("pay_134_1");
    expect(window.location.search).toBe("?search=pay_134_1");
  });

  test("leaves no search in the URL for a term of spaces", () => {
    window.history.replaceState(null, "", "/?search=pay_1");

    submit("   ");

    expect(window.location.href).toBe(`${window.location.origin}/`);
  });

  test("adds one history entry for a new term and none for the same term", () => {
    const before = window.history.length;

    const result = submit("pay_1");
    act(() => result.current.submitSearch());

    expect(window.history.length).toBe(before + 1);
  });

  test("logs the action and the page, and not the term", () => {
    submit("pay_134_1");

    expect(entries).toEqual([
      { name: "ui.filter_changed", fields: { action: "search", page: 1 } },
    ]);
  });
});

test("replaces a draft that was not submitted when the user goes back", async () => {
  const result = submit("pay_1");
  act(() => result.current.setDraft("pay_2"));

  act(() => window.history.back());

  await waitFor(() =>
    expect(result.current.filters).toEqual({ search: "", page: 1 }),
  );
  expect(result.current.draft).toBe("");
});
