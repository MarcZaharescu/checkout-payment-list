import { PAGE_SIZE } from "@features/payments/config";

export interface Filters {
  search: string;
  page: number;
}

export function hasActiveFilters({ search }: Filters): boolean {
  return search !== "";
}

export function toQueryParams({ search, page }: Filters): URLSearchParams {
  return new URLSearchParams({
    ...(search && { search }),
    page: String(page),
    pageSize: String(PAGE_SIZE),
  });
}
