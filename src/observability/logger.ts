/** How a request ended. A 404 is "ok": it is a normal answer (ADR 0011). */
export type RequestOutcome =
  | { resultKind: "ok"; status: number; rowCount: number }
  /** The status is null when no response arrived. */
  | { resultKind: "error"; status: number | null; errorName: string };

/** Each event and its fields. No customer data and no search term: see docs/observability.md. */
export interface LogEvents {
  "payments.request": {
    requestId: string;
    hasSearch: boolean;
    page: number;
    pageSize: number;
  };
  "payments.response": {
    requestId: string;
    durationMs: number;
  } & RequestOutcome;
  "ui.filter_changed": {
    action: "search" | "clear";
    page: number;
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
