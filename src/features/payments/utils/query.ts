import { PAGE_SIZE } from "@constants";
import type { PaymentQuery } from "./filters";

export function toQueryParams({
  search,
  currency,
  page,
}: PaymentQuery): URLSearchParams {
  return new URLSearchParams({
    ...(search && { search }),
    ...(currency && { currency }),
    page: String(page),
    pageSize: String(PAGE_SIZE),
  });
}
