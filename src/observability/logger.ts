import type { CurrencyFilter } from "@app-types/payment";

export type RequestOutcome =
  | { resultKind: "success"; status: number; rowCount: number }
  /** A search with no match. It is not a fault, so it stays out of the error rate (ADR 0011). */
  | { resultKind: "notFound"; status: 404 }
  /** The status is null when no response arrived. */
  | { resultKind: "error"; status: number | null; errorName: string };

/** Each event and its fields. No customer data and no search term: see docs/observability.md. */
export interface LogEvents {
  "payments.request": {
    requestId: string;
    hasSearch: boolean;
    currency: CurrencyFilter;
    page: number;
    pageSize: number;
  };
  "payments.response": {
    requestId: string;
    durationMs: number;
  } & RequestOutcome;
  "ui.filter_changed": {
    action: "search" | "currency" | "clear" | "page";
    page: number;
  };
  "ui.render_error": {
    errorName: string;
    message: string;
    componentStack: string;
  };
}

export type LogEntry = {
  [Name in keyof LogEvents]: { name: Name; fields: LogEvents[Name] };
}[keyof LogEvents];

export type LogSink = (entry: LogEntry) => void;

let sink: LogSink = () => {};

export function setLogSink(next: LogSink): void {
  sink = next;
}

export function logEvent(entry: LogEntry): void {
  sink(entry);
}
