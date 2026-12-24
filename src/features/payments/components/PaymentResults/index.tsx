import { Spinner } from "@common/components/Spinner";
import { I18N } from "@constants/i18n";
import type { FetchState } from "@features/payments/api/use-payments";
import { EmptyBox } from "@features/payments/components/EmptyBox";
import { ErrorMessage } from "@features/payments/components/ErrorMessage";
import { Pagination } from "@features/payments/components/Pagination";
import { PaymentsTable } from "@features/payments/components/PaymentsTable";

export interface PaymentResultsProps {
  state: FetchState;
  page: number;
  isShowingOldRows: boolean;
  onPageChange: (page: number) => void;
}

export function PaymentResults({
  state,
  page,
  isShowingOldRows,
  onPageChange,
}: PaymentResultsProps) {
  if (state.kind === "error") return <ErrorMessage status={state.status} />;
  if (state.kind === "success" && state.payments.length === 0) {
    return <EmptyBox page={page} onPageChange={onPageChange} />;
  }

  return (
    <section
      aria-label={I18N.PAGE_TITLE}
      aria-busy={state.kind === "loading" || isShowingOldRows}
      className="overflow-hidden rounded-md border border-gray-200 bg-white"
    >
      {state.kind === "loading" ? (
        <Spinner />
      ) : (
        <>
          <div className={isShowingOldRows ? "opacity-50" : ""}>
            <PaymentsTable payments={state.payments} />
          </div>
          <Pagination
            page={page}
            totalPayments={state.total}
            onPageChange={onPageChange}
          />
        </>
      )}
    </section>
  );
}
