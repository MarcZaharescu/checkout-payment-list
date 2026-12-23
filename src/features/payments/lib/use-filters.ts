import { useCallback, useEffect, useState } from "react";
import { logEvent } from "@observability/logger";
import { readFilters, writeFilters } from "./filters-url";
import type { Filters } from "./query";

function useOnBrowserNavigation(onFilters: (filters: Filters) => void) {
  useEffect(() => {
    const onPopState = () => onFilters(readFilters());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [onFilters]);
}

/** The submitted filters, which live in the URL, and the draft text of the search input. */
export function useFilters() {
  const [filters, setFilters] = useState(readFilters);
  const [draft, setDraft] = useState(filters.search);

  const showFilters = useCallback((next: Filters) => {
    setFilters(next);
    setDraft(next.search);
  }, []);

  useOnBrowserNavigation(showFilters);

  const submitSearch = () => {
    const next = { search: draft.trim(), page: 1 };
    writeFilters(next);
    showFilters(next);
    logEvent({
      name: "ui.filter_changed",
      fields: { action: "search", page: next.page },
    });
  };

  return { filters, draft, setDraft, submitSearch };
}
