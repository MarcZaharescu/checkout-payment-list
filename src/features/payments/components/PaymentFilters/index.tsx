import { useRef } from "react";
import type { CurrencyFilter } from "@app-types/payment";
import { Button } from "@common/components/Button";
import { FilterRow } from "@common/components/FilterRow";
import { Input } from "@common/components/Input";
import { I18N } from "@constants/i18n";
import { CurrencySelect } from "@features/payments/components/CurrencySelect";
import { MAX_SEARCH_LENGTH } from "@features/payments/config";
import { type Filters, hasActiveFilters } from "@features/payments/lib/filters";
import { useSearchDraft } from "@features/payments/hooks/use-search-draft";

export interface PaymentFiltersProps {
  filters: Filters;
  onSearch: (term: string) => void;
  onCurrencyChange: (currency: CurrencyFilter) => void;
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
    >
      <FilterRow>
        <div className="md:w-1/2">
          <Input
            ref={searchInput}
            type="search"
            ariaLabel={I18N.SEARCH_LABEL}
            placeholder={I18N.SEARCH_PLACEHOLDER}
            maxLength={MAX_SEARCH_LENGTH}
            value={draft}
            onChange={setDraft}
          />
        </div>
        <CurrencySelect
          currency={filters.currency}
          onChange={onCurrencyChange}
        />
        <Button type="submit" variant="primary">
          {I18N.SEARCH_BUTTON}
        </Button>
        {hasActiveFilters(filters) && (
          <Button variant="secondary" onClick={clearAndFocusSearch}>
            {I18N.CLEAR_FILTERS}
          </Button>
        )}
      </FilterRow>
    </form>
  );
}
