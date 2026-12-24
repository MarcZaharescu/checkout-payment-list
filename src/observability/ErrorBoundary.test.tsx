import { render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { I18N } from "@constants/i18n";
import { captureLogsPerTest } from "@test-utils/capture-logs";
import { ErrorBoundary } from "./ErrorBoundary";

const entries = captureLogsPerTest();
afterEach(() => vi.restoreAllMocks());

function Broken(): never {
  throw new TypeError("boom");
}

test("shows the fallback and logs ui.render_error when a child throws", () => {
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
