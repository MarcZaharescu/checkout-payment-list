import { API_URL, PAGE_SIZE } from "@constants";
import {
  createRequestLogger,
  type RequestLogger,
} from "@observability/utils/request-logger";
import type { PaymentSearchResponse } from "@app-types/payment";
import type { PaymentQuery } from "@features/payments/utils/filters";
import { toQueryParams } from "@features/payments/utils/query";

export class PaymentsError extends Error {
  readonly status: number | null;

  constructor(status: number | null) {
    super(`Payments request failed (status: ${status ?? "none"})`);
    this.name = "PaymentsError";
    this.status = status;
  }
}

function handleFailure(
  { logError, logNotFound }: RequestLogger,
  errorName: string,
  status: number | null,
  signal: AbortSignal,
): never {
  // A cancelled request is not a failure, so it is not logged as one.
  signal.throwIfAborted();
  if (status === 404) logNotFound();
  else logError(status, errorName);
  throw new PaymentsError(status);
}

export async function fetchPayments(
  filters: PaymentQuery,
  signal: AbortSignal,
): Promise<PaymentSearchResponse> {
  const logger = createRequestLogger();
  logger.logRequest({
    hasSearch: filters.search !== "",
    currency: filters.currency,
    page: filters.page,
    pageSize: PAGE_SIZE,
  });
  const response = await fetch(`${API_URL}?${toQueryParams(filters)}`, {
    signal,
  }).catch((error: Error) => handleFailure(logger, error.name, null, signal));
  const { ok, status } = response;
  if (!ok) handleFailure(logger, "HttpError", status, signal);

  const body: PaymentSearchResponse = await response
    .json()
    .catch((error: Error) => handleFailure(logger, error.name, status, signal));
  logger.logSuccess(status, body.payments.length);
  return body;
}
