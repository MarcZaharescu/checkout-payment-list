import type { CurrencyFilter } from "@app-types/payment";
import { CURRENCIES } from "@constants";

export interface Filters {
  search: string;
  currency: CurrencyFilter;
  page: number;
}

export const NO_FILTERS: Filters = { search: "", currency: "", page: 1 };

export function parseCurrency(text: string): CurrencyFilter {
  return CURRENCIES.find((code) => code === text) ?? "";
}

export function hasActiveFilters({ search, currency }: Filters): boolean {
  return search !== "" || currency !== "";
}
