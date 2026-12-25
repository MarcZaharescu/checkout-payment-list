import {
  keepPreviousData,
  useQuery,
  type UseQueryResult,
} from "@tanstack/react-query";
import type { PaymentQuery } from "@features/payments/utils/filters";
import type { PaymentSearchResponse } from "@app-types/payment";
import { fetchPayments, PaymentsError } from "./payments-client";

export type FetchState =
  | { kind: "loading" }
  | ({ kind: "success" } & PaymentSearchResponse)
  | { kind: "error"; status: PaymentsError["status"] };

function toFetchState(
  query: UseQueryResult<PaymentSearchResponse>,
): FetchState {
  if (query.isPending) return { kind: "loading" };
  if (query.isError) {
    const { error } = query;
    return {
      kind: "error",
      status: error instanceof PaymentsError ? error.status : null,
    };
  }
  return { kind: "success", ...query.data };
}

export function usePayments(filters: PaymentQuery) {
  const query = useQuery({
    queryKey: ["payments", filters],
    queryFn: ({ signal }) => fetchPayments(filters, signal),
    placeholderData: keepPreviousData,
  });

  return {
    state: toFetchState(query),
    isShowingOldRows: query.isPlaceholderData,
    refetch: query.refetch,
  };
}
