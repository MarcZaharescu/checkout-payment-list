import type { CurrencyFilter } from "@app-types/payment";
import { CURRENCIES } from "@constants";

export interface Filters {
  search: string;
  currency: CurrencyFilter;
}

/** The filters and the page: all that one request needs. */
export interface PaymentQuery extends Filters {
  page: number;
}

export const FIRST_PAGE: PaymentQuery = { search: "", currency: "", page: 1 };

export function parseCurrency(text: string): CurrencyFilter {
  return CURRENCIES.find((code) => code === text) ?? "";
}

export function hasActiveFilters({ search, currency }: Filters): boolean {
  return search !== "" || currency !== "";
}
