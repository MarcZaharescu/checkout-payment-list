import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { I18N } from "@constants/i18n";
import { ErrorBoundary } from "./ErrorBoundary";
import { type LogEntry, setLogSink } from "./logger";

afterEach(() => {
  setLogSink(() => {});
  vi.restoreAllMocks();
});

function Broken(): never {
  throw new TypeError("boom");
}

test("shows the fallback and logs ui.render_error when a child throws", () => {
  const entries: LogEntry[] = [];
  setLogSink((entry) => entries.push(entry));
  // React reports each caught error on the console.
  vi.spyOn(console, "error").mockImplementation(() => {});

  render(
    <ErrorBoundary fallback={<p role="alert">{I18N.SOMETHING_WENT_WRONG}</p>}>
      <Broken />
    </ErrorBoundary>,
  );

  expect(screen.getByRole("alert")).toHaveTextContent(
    I18N.SOMETHING_WENT_WRONG,
  );
  expect(entries).toEqual([
    {
      name: "ui.render_error",
      fields: {
        errorName: "TypeError",
        message: "boom",
        componentStack: expect.stringContaining("Broken"),
      },
    },
  ]);
});
