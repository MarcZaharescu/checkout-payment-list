import { logEvent, type LogEvents } from "@observability/logger";

/** Creates the log functions for one request. They share its ID and start time. */
export function createRequestLogger() {
  const requestId = crypto.randomUUID();
  const startedAt = performance.now();
  const getDurationMs = () => Math.round(performance.now() - startedAt);

  return {
    logRequest: ({
      hasSearch,
      currency,
      page,
      pageSize,
    }: Omit<LogEvents["payments.request"], "requestId">) =>
      logEvent({
        name: "payments.request",
        fields: { requestId, hasSearch, currency, page, pageSize },
      }),
    logSuccess: (status: number, rowCount: number) =>
      logEvent({
        name: "payments.response",
        fields: {
          requestId,
          durationMs: getDurationMs(),
          resultKind: "success",
          status,
          rowCount,
        },
      }),
    logNotFound: () =>
      logEvent({
        name: "payments.response",
        fields: {
          requestId,
          durationMs: getDurationMs(),
          resultKind: "notFound",
          status: 404,
        },
      }),
    logError: (status: number | null, errorName: string) =>
      logEvent({
        name: "payments.response",
        fields: {
          requestId,
          durationMs: getDurationMs(),
          resultKind: "error",
          status,
          errorName,
        },
      }),
  };
}

export type RequestLogger = ReturnType<typeof createRequestLogger>;
