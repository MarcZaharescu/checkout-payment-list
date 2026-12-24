import { useId } from "react";
import { I18N } from "@constants/i18n";
import { usePayments } from "@features/payments/api/use-payments";
import { MessageBox } from "@features/payments/components/MessageBox";
import { PaymentFilters } from "@features/payments/components/PaymentFilters";
import { PaymentsTable } from "@features/payments/components/PaymentsTable";
import { Spinner } from "@features/payments/components/Spinner";
import { useFilters } from "@features/payments/lib/use-filters";

export const PaymentsPage = () => {
  const titleId = useId();
  const { filters, submitSearch, clearFilters } = useFilters();
  const state = usePayments(filters);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <h2 id={titleId} className="mb-6 text-2xl font-semibold text-gray-800">
        {I18N.PAGE_TITLE}
      </h2>
      <PaymentFilters
        filters={filters}
        onSearch={submitSearch}
        onClear={clearFilters}
      />
      {state.kind === "notFound" ? (
        <MessageBox>{I18N.PAYMENT_NOT_FOUND}</MessageBox>
      ) : (
        <section
          aria-labelledby={titleId}
          aria-busy={state.kind === "loading"}
          className="overflow-hidden rounded-md border border-gray-200 bg-white"
        >
          {state.kind === "loading" && <Spinner />}
          {state.kind === "ok" && <PaymentsTable payments={state.payments} />}
        </section>
      )}
    </div>
  );
};
