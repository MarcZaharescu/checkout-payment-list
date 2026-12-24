import { PAGE_SIZE } from "@features/payments/config";

export interface Filters {
  search: string;
  /** A code from CURRENCIES, or "" for all currencies. */
  currency: string;
  page: number;
}

export function hasActiveFilters({ search, currency }: Filters): boolean {
  return search !== "" || currency !== "";
}

export function toQueryParams({
  search,
  currency,
  page,
}: Filters): URLSearchParams {
  return new URLSearchParams({
    ...(search && { search }),
    ...(currency && { currency }),
    page: String(page),
    pageSize: String(PAGE_SIZE),
  });
}
