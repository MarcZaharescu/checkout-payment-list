import { useRef } from "react";
import { I18N } from "@constants/i18n";
import { CurrencySelect } from "@features/payments/components/CurrencySelect";
import { MAX_SEARCH_LENGTH } from "@features/payments/config";
import { type Filters, hasActiveFilters } from "@features/payments/lib/query";
import { useSearchDraft } from "@features/payments/lib/use-search-draft";

export interface PaymentFiltersProps {
  filters: Filters;
  onSearch: (term: string) => void;
  onCurrencyChange: (currency: string) => void;
  onClear: () => void;
}

export function PaymentFilters({
  filters,
  onSearch,
  onCurrencyChange,
  onClear,
}: PaymentFiltersProps) {
  const [draft, setDraft] = useSearchDraft(filters.search);
  const searchInput = useRef<HTMLInputElement>(null);

  const clearAndFocusSearch = () => {
    onClear();
    searchInput.current?.focus();
  };

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(draft);
      }}
      className="mb-6 flex flex-col gap-4 md:flex-row md:items-center"
    >
      <input
        ref={searchInput}
        type="search"
        aria-label={I18N.SEARCH_LABEL}
        placeholder={I18N.SEARCH_PLACEHOLDER}
        maxLength={MAX_SEARCH_LENGTH}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        className="w-full rounded-md border border-gray-300 bg-white px-4 py-2 shadow-sm placeholder:text-gray-500 focus:border-blue-600 focus:outline-none focus:ring focus:ring-blue-500/40 md:w-1/2"
      />
      <CurrencySelect currency={filters.currency} onChange={onCurrencyChange} />
      <button
        type="submit"
        className="rounded-md bg-[#3d6cd1] px-4 py-2 text-white hover:bg-[#21419a]"
      >
        {I18N.SEARCH_BUTTON}
      </button>
      {hasActiveFilters(filters) && (
        <button
          type="button"
          onClick={clearAndFocusSearch}
          className="rounded-md bg-gray-500 px-4 py-2 text-white hover:bg-gray-600"
        >
          {I18N.CLEAR_FILTERS}
        </button>
      )}
    </form>
  );
}
