import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { I18N } from "@constants/i18n";
import { PaymentFilters } from ".";

function renderFilters() {
  const props = { draft: "pay_1", onDraftChange: vi.fn(), onSubmit: vi.fn() };
  render(<PaymentFilters {...props} />);
  return props;
}

const searchBox = () =>
  screen.getByRole("searchbox", { name: I18N.SEARCH_LABEL });

test("shows the draft in a named search input with a placeholder", () => {
  renderFilters();

  expect(searchBox()).toHaveValue("pay_1");
  expect(searchBox()).toHaveAttribute("placeholder", I18N.SEARCH_PLACEHOLDER);
});

test("gives the typed text to onDraftChange and does not submit", async () => {
  const { onDraftChange, onSubmit } = renderFilters();

  await userEvent.type(searchBox(), "2");

  expect(onDraftChange).toHaveBeenCalledExactlyOnceWith("pay_12");
  expect(onSubmit).not.toHaveBeenCalled();
});

test("submits with the Search button and does not reload the page", async () => {
  const { onSubmit } = renderFilters();
  let reloadPrevented = false;
  window.addEventListener(
    "submit",
    (event) => {
      reloadPrevented = event.defaultPrevented;
    },
    { once: true },
  );

  await userEvent.click(
    screen.getByRole("button", { name: I18N.SEARCH_BUTTON }),
  );

  expect(onSubmit).toHaveBeenCalledOnce();
  expect(reloadPrevented).toBe(true);
});
