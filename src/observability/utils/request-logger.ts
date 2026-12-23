import {
  logEvent,
  type LogEvents,
  type RequestOutcome,
} from "@observability/logger";

/** Creates the log functions for one request. They share its ID and start time. */
export function createRequestLogger() {
  const requestId = crypto.randomUUID();
  const startedAt = performance.now();
  const logResponse = (outcome: RequestOutcome) => {
    const durationMs = Math.round(performance.now() - startedAt);
    logEvent({
      name: "payments.response",
      fields: { requestId, durationMs, ...outcome },
    });
  };

  return {
    // Names each field, so that an extra one, such as a search term, is never logged.
    logRequest: ({
      hasSearch,
      page,
      pageSize,
    }: Omit<LogEvents["payments.request"], "requestId">) =>
      logEvent({
        name: "payments.request",
        fields: { requestId, hasSearch, page, pageSize },
      }),
    logSuccess: (status: number, rowCount: number) =>
      logResponse({ resultKind: "ok", status, rowCount }),
    logError: (status: number | null, errorName: string) =>
      logResponse({ resultKind: "error", status, errorName }),
  };
}

export type LogError = ReturnType<typeof createRequestLogger>["logError"];
