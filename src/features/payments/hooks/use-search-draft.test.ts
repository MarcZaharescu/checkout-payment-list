import { act, renderHook } from "@testing-library/react";
import { expect, test } from "vitest";
import { useSearchDraft } from "./use-search-draft";

function renderDraft(submitted: string) {
  const { result, rerender } = renderHook(useSearchDraft, {
    initialProps: submitted,
  });
  return {
    draft: () => result.current[0],
    type: (text: string) => act(() => result.current[1](text)),
    rerender,
  };
}

test("starts with the submitted search and keeps the typed text", () => {
  const { draft, type, rerender } = renderDraft("pay_1");
  expect(draft()).toBe("pay_1");

  type("pay_2");
  rerender("pay_1");

  expect(draft()).toBe("pay_2");
});

test("replaces the typed text when the submitted search changes", () => {
  const { draft, type, rerender } = renderDraft("pay_1");
  type("pay_2");

  rerender("");

  expect(draft()).toBe("");
});
