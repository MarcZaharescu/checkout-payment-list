import { CURRENCIES } from "@constants";
import { MAX_SEARCH_LENGTH } from "@features/payments/config";
import type { Filters } from "./query";

/** Anyone can edit the URL, so an invalid value becomes the default (ADR 0004). */
export function parseFilters(queryString: string): Filters {
  const params = new URLSearchParams(queryString);
  const search = params.get("search")?.trim() ?? "";
  const currency = params.get("currency") ?? "";
  const page = Number(params.get("page"));
  return {
    search: search.length <= MAX_SEARCH_LENGTH ? search : "",
    currency: CURRENCIES.includes(currency) ? currency : "",
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

function toUrl({ search, currency, page }: Filters): string {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (currency) params.set("currency", currency);
  if (page > 1) params.set("page", String(page));
  return params.size > 0 ? `?${params}` : window.location.pathname;
}

export function readFilters(): Filters {
  return parseFilters(window.location.search);
}

/** Adds a history entry, unless the URL already has these filters. */
export function writeFilters(filters: Filters) {
  const url = toUrl(filters);
  if (url !== toUrl(readFilters())) window.history.pushState(null, "", url);
}
