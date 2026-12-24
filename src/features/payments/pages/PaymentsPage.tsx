import { useId } from "react";
import { I18N } from "@constants/i18n";
import { usePayments } from "@features/payments/api/use-payments";
import { ErrorMessage } from "@features/payments/components/ErrorMessage";
import { PaymentFilters } from "@features/payments/components/PaymentFilters";
import { PaymentsTable } from "@features/payments/components/PaymentsTable";
import { Spinner } from "@features/payments/components/Spinner";
import { useFilters } from "@features/payments/lib/use-filters";

export const PaymentsPage = () => {
  const titleId = useId();
  const { filters, submitSearch, selectCurrency, clearFilters } = useFilters();
  const { state, refetch } = usePayments(filters);

  const searchOrRetry = (term: string) => {
    submitSearch(term);
    // Lets the user retry after an error: for the same term, React Query sends no new request.
    if (term.trim() === filters.search) refetch();
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <h2 id={titleId} className="mb-6 text-2xl font-semibold text-gray-800">
        {I18N.PAGE_TITLE}
      </h2>
      <PaymentFilters
        filters={filters}
        onSearch={searchOrRetry}
        onCurrencyChange={selectCurrency}
        onClear={clearFilters}
      />
      {state.kind === "error" ? (
        <ErrorMessage status={state.status} />
      ) : (
        <section
          aria-labelledby={titleId}
          aria-busy={state.kind === "loading"}
          className="overflow-hidden rounded-md border border-gray-200 bg-white"
        >
          {state.kind === "loading" && <Spinner />}
          {state.kind === "success" && (
            <PaymentsTable payments={state.payments} />
          )}
        </section>
      )}
    </div>
  );
};
