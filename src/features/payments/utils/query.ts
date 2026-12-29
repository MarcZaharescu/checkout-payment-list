import { PAGE_SIZE } from "@constants";
import { parseComplexQuery } from "./complex-query";
import type { Filters, PaymentQuery } from "./filters";

function toApiFilters({ search, currency }: Filters): Filters {
  const query = parseComplexQuery(search);
  // The API takes one currency. The unchanged text matches no payment, so two different currencies give a 404.
  if (!query || (currency && currency !== query.currency)) {
    return { search, currency };
  }
  return { search: query.id, currency: query.currency };
}

export function toQueryParams({
  page,
  ...filters
}: PaymentQuery): URLSearchParams {
  const { search, currency } = toApiFilters(filters);
  return new URLSearchParams({
    ...(search && { search }),
    ...(currency && { currency }),
    page: String(page),
    pageSize: String(PAGE_SIZE),
  });
}
