import { API_URL } from "@constants";
import {
  createRequestLogger,
  type LogError,
} from "@observability/utils/request-logger";
import type { PaymentSearchResponse } from "@app-types/payment";
import { PAGE_SIZE } from "@features/payments/config";
import { type Filters, toQueryParams } from "@features/payments/lib/query";

export type PaymentsResult =
  ({ kind: "ok" } & PaymentSearchResponse) | { kind: "notFound" };

export class PaymentsError extends Error {
  readonly status: number | null;

  constructor(status: number | null) {
    super(`Payments request failed (status: ${status ?? "none"})`);
    this.name = "PaymentsError";
    this.status = status;
  }
}

function handleFailure(
  logError: LogError,
  errorName: string,
  status: number | null,
): never {
  logError(status, errorName);
  throw new PaymentsError(status);
}

export async function fetchPayments(filters: Filters): Promise<PaymentsResult> {
  const { logRequest, logSuccess, logError } = createRequestLogger();
  logRequest({
    hasSearch: filters.search !== "",
    page: filters.page,
    pageSize: PAGE_SIZE,
  });
  const response = await fetch(`${API_URL}?${toQueryParams(filters)}`).catch(
    (error: Error) => handleFailure(logError, error.name, null),
  );
  const { ok, status } = response;
  if (status === 404) {
    logSuccess(status, 0);
    return { kind: "notFound" };
  }
  if (!ok) handleFailure(logError, "HttpError", status);

  const body: PaymentSearchResponse = await response
    .json()
    .catch((error: Error) => handleFailure(logError, error.name, status));
  logSuccess(status, body.payments.length);
  return { kind: "ok", ...body };
}
