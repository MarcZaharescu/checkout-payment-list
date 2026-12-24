import { afterEach, beforeEach } from "vitest";
import { type LogEntry, setLogSink } from "@observability/logger";

export function captureLogsPerTest(): LogEntry[] {
  const entries: LogEntry[] = [];
  beforeEach(() => {
    entries.length = 0;
    setLogSink((entry) => entries.push(entry));
  });
  afterEach(() => setLogSink(() => {}));
  return entries;
}

export const requestIdOf = (entry: LogEntry) =>
  "requestId" in entry.fields ? entry.fields.requestId : undefined;
