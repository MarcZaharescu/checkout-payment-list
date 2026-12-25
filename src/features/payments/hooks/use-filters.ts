import { useEffect, useState } from "react";
import type { CurrencyFilter } from "@app-types/payment";
import { logEvent, type LogEvents } from "@observability/logger";
import {
  FIRST_PAGE,
  type PaymentQuery,
} from "@features/payments/utils/filters";
import {
  readFilters,
  pushFiltersIfChanged,
} from "@features/payments/utils/filters-url";

type FilterAction = LogEvents["ui.filter_changed"]["action"];

function useOnBrowserNavigation(onFilters: (filters: PaymentQuery) => void) {
  useEffect(() => {
    const onPopState = () => onFilters(readFilters());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [onFilters]);
}

export function useFilters() {
  const [filters, setFilters] = useState(readFilters);

  useOnBrowserNavigation(setFilters);

  const applyFilters = (next: PaymentQuery, action: FilterAction) => {
    pushFiltersIfChanged(next);
    setFilters(next);
    logEvent({
      name: "ui.filter_changed",
      fields: { action, page: next.page },
    });
  };

  const submitSearch = (term: string) =>
    applyFilters({ ...filters, search: term.trim(), page: 1 }, "search");
  const selectCurrency = (currency: CurrencyFilter) =>
    applyFilters({ ...filters, currency, page: 1 }, "currency");
  const clearFilters = () => applyFilters(FIRST_PAGE, "clear");
  const goToPage = (page: number) => applyFilters({ ...filters, page }, "page");

  return { filters, submitSearch, selectCurrency, clearFilters, goToPage };
}
