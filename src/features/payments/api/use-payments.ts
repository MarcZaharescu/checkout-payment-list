import { useQuery } from "@tanstack/react-query";
import {
  fetchPayments,
  PaymentsError,
  type PaymentsResult,
} from "./payments-client";

export type FetchState =
  | { kind: "loading" }
  | PaymentsResult
  | { kind: "error"; status: PaymentsError["status"] };

export function usePayments(page: number): FetchState {
  const query = useQuery({
    queryKey: ["payments", page],
    queryFn: () => fetchPayments(page),
  });

  if (query.isPending) return { kind: "loading" };
  if (query.isError) {
    const { error } = query;
    return {
      kind: "error",
      status: error instanceof PaymentsError ? error.status : null,
    };
  }
  return query.data;
}
