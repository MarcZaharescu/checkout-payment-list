import { Container } from "@common/components/Container";
import { Title } from "@common/components/Title";
import { I18N } from "@constants/i18n";
import { usePayments } from "@features/payments/api/use-payments";
import { PaymentFilters } from "@features/payments/components/PaymentFilters";
import { PaymentResults } from "@features/payments/components/PaymentResults";
import { useFilters } from "@features/payments/hooks/use-filters";

export const PaymentsPage = () => {
  const { filters, submitSearch, selectCurrency, clearFilters, goToPage } =
    useFilters();
  const { state, isShowingOldRows, refetch } = usePayments(filters);

  const searchOrRetry = (term: string) => {
    submitSearch(term);
    // Lets the user retry after an error: for the same term on page 1, React Query sends no new request.
    if (term.trim() === filters.search && filters.page === 1) refetch();
  };

  return (
    <Container>
      <Title>{I18N.PAGE_TITLE}</Title>
      <PaymentFilters
        filters={filters}
        onSearch={searchOrRetry}
        onCurrencyChange={selectCurrency}
        onClear={clearFilters}
      />
      <PaymentResults
        state={state}
        page={filters.page}
        isShowingOldRows={isShowingOldRows}
        onPageChange={goToPage}
      />
    </Container>
  );
};
