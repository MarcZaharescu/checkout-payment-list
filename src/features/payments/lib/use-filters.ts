import { useEffect, useState } from "react";
import { logEvent, type LogEvents } from "@observability/logger";
import { readFilters, writeFilters } from "./filters-url";
import type { Filters } from "./query";

type FilterAction = LogEvents["ui.filter_changed"]["action"];

function useOnBrowserNavigation(onFilters: (filters: Filters) => void) {
  useEffect(() => {
    const onPopState = () => onFilters(readFilters());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [onFilters]);
}

/** The submitted filters, which live in the URL. */
export function useFilters() {
  const [filters, setFilters] = useState(readFilters);

  useOnBrowserNavigation(setFilters);

  const applyFilters = (next: Filters, action: FilterAction) => {
    writeFilters(next);
    setFilters(next);
    logEvent({
      name: "ui.filter_changed",
      fields: { action, page: next.page },
    });
  };

  const submitSearch = (term: string) =>
    applyFilters({ ...filters, search: term.trim(), page: 1 }, "search");
  const selectCurrency = (currency: string) =>
    applyFilters({ ...filters, currency, page: 1 }, "currency");
  const clearFilters = () =>
    applyFilters({ search: "", currency: "", page: 1 }, "clear");
  const goToPage = (page: number) => applyFilters({ ...filters, page }, "page");

  return { filters, submitSearch, selectCurrency, clearFilters, goToPage };
}
