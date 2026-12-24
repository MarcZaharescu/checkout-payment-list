import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { I18N } from "@constants/i18n";
import { MAX_SEARCH_LENGTH } from "@features/payments/config";
import { NO_FILTERS } from "@features/payments/lib/filters";
import { PaymentFilters, type PaymentFiltersProps } from ".";

function renderFilters(overrides: Partial<PaymentFiltersProps> = {}) {
  const props = {
    filters: NO_FILTERS,
    onSearch: vi.fn(),
    onCurrencyChange: vi.fn(),
    onClear: vi.fn(),
    ...overrides,
  };
  render(<PaymentFilters {...props} />);
  return props;
}

const searchBox = () =>
  screen.getByRole("searchbox", { name: I18N.SEARCH_LABEL });

test("shows the submitted search in a named search input with a placeholder", () => {
  renderFilters({ filters: { search: "pay_1", currency: "", page: 1 } });

  expect(searchBox()).toHaveValue("pay_1");
  expect(searchBox()).toHaveAttribute("placeholder", I18N.SEARCH_PLACEHOLDER);
});

test("is a search landmark", () => {
  renderFilters();

  expect(screen.getByRole("search")).toContainElement(searchBox());
});

test("keeps only the first characters of a search that is too long", async () => {
  renderFilters();

  await userEvent.click(searchBox());
  await userEvent.paste("a".repeat(MAX_SEARCH_LENGTH + 1));

  expect(searchBox()).toHaveValue("a".repeat(MAX_SEARCH_LENGTH));
});

test("shows the typed text and does not search", async () => {
  const { onSearch } = renderFilters();

  await userEvent.type(searchBox(), "pay_12");

  expect(searchBox()).toHaveValue("pay_12");
  expect(onSearch).not.toHaveBeenCalled();
});

test("searches for the typed text with the Search button and does not reload the page", async () => {
  const { onSearch } = renderFilters();
  let reloadPrevented = false;
  window.addEventListener(
    "submit",
    (event) => {
      reloadPrevented = event.defaultPrevented;
    },
    { once: true },
  );

  await userEvent.type(searchBox(), "pay_12");
  await userEvent.click(
    screen.getByRole("button", { name: I18N.SEARCH_BUTTON }),
  );

  expect(onSearch).toHaveBeenCalledExactlyOnceWith("pay_12");
  expect(reloadPrevented).toBe(true);
});

test("has no Clear Filters button without an active filter", () => {
  renderFilters();

  expect(
    screen.queryByRole("button", { name: I18N.CLEAR_FILTERS }),
  ).not.toBeInTheDocument();
});

test("clears with the Clear Filters button, does not search, and focuses the input", async () => {
  const { onClear, onSearch } = renderFilters({
    filters: { search: "pay_1", currency: "", page: 1 },
  });

  await userEvent.click(
    screen.getByRole("button", { name: I18N.CLEAR_FILTERS }),
  );

  expect(onClear).toHaveBeenCalledOnce();
  expect(onSearch).not.toHaveBeenCalled();
  expect(searchBox()).toHaveFocus();
});
