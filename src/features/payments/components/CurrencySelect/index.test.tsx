import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import type { CurrencyFilter } from "@app-types/payment";
import { CURRENCIES } from "@constants";
import { I18N } from "@constants/i18n";
import { CurrencySelect } from ".";

const currencySelect = () =>
  screen.getByRole("combobox", { name: I18N.CURRENCY_FILTER_LABEL });

test("offers Currencies and then each code, and shows the chosen one", () => {
  render(<CurrencySelect currency="EUR" onChange={vi.fn()} />);

  expect(
    screen.getAllByRole("option").map((option) => option.textContent),
  ).toEqual([I18N.CURRENCIES_OPTION, ...CURRENCIES]);
  expect(currencySelect()).toHaveValue("EUR");
});

test.each<[CurrencyFilter, string, CurrencyFilter]>([
  ["", "USD", "USD"],
  ["USD", I18N.CURRENCIES_OPTION, ""],
])("from '%s', a choice of %s reports '%s'", async (currency, option, code) => {
  const onChange = vi.fn();
  render(<CurrencySelect currency={currency} onChange={onChange} />);

  await userEvent.selectOptions(currencySelect(), option);

  expect(onChange).toHaveBeenCalledExactlyOnceWith(code);
});
