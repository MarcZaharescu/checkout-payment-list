import { PAGE_SIZE } from "@features/payments/config";
import type { Filters } from "./filters";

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
