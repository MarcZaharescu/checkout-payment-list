import { API_URL } from "@constants";
import {
  createRequestLogger,
  type RequestLogger,
} from "@observability/utils/request-logger";
import type { PaymentSearchResponse } from "@app-types/payment";
import { PAGE_SIZE } from "@features/payments/config";
import type { Filters } from "@features/payments/lib/filters";
import { toQueryParams } from "@features/payments/lib/query";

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
): never {
  if (status === 404) logNotFound();
  else logError(status, errorName);
  throw new PaymentsError(status);
}

export async function fetchPayments(
  filters: Filters,
): Promise<PaymentSearchResponse> {
  const logger = createRequestLogger();
  logger.logRequest({
    hasSearch: filters.search !== "",
    currency: filters.currency,
    page: filters.page,
    pageSize: PAGE_SIZE,
  });
  const response = await fetch(`${API_URL}?${toQueryParams(filters)}`).catch(
    (error: Error) => handleFailure(logger, error.name, null),
  );
  const { ok, status } = response;
  if (!ok) handleFailure(logger, "HttpError", status);

  const body: PaymentSearchResponse = await response
    .json()
    .catch((error: Error) => handleFailure(logger, error.name, status));
  logger.logSuccess(status, body.payments.length);
  return body;
}
