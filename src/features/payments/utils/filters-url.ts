import { MAX_SEARCH_LENGTH } from "@constants";
import { isComplexQuery } from "./complex-query";
import { type PaymentQuery, parseCurrency } from "./filters";

/** Anyone can edit the URL, so an invalid value becomes the default (ADR 0004). */
export function parseFilters(queryString: string): PaymentQuery {
  const params = new URLSearchParams(queryString);
  const search = params.get("search")?.trim() ?? "";
  const page = Number(params.get("page"));
  return {
    search: search.length <= MAX_SEARCH_LENGTH ? search : "",
    currency: parseCurrency(params.get("currency") ?? ""),
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

function toUrl({ search, currency, page }: PaymentQuery): string {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (currency) params.set("currency", currency);
  if (page > 1) params.set("page", String(page));
  return params.size > 0 ? `?${params}` : window.location.pathname;
}

export function readFilters(): PaymentQuery {
  return parseFilters(window.location.search);
}

export function pushFiltersIfChanged(filters: PaymentQuery) {
  // A complex query is not in the URL yet (ADR 0004).
  const url = isComplexQuery(filters.search)
    ? window.location.pathname
    : toUrl(filters);
  if (url !== toUrl(readFilters())) window.history.pushState(null, "", url);
}
