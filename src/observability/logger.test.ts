import { afterEach, describe, expect, it, vi } from "vitest";
import { type LogEntry, logEvent, setLogSink } from "./logger";

const entry: LogEntry = {
  name: "payments.response",
  fields: {
    requestId: "req-1",
    durationMs: 12,
    resultKind: "success",
    status: 200,
    rowCount: 5,
  },
};

afterEach(() => setLogSink(() => {}));

describe("logEvent", () => {
  it("does nothing before a sink is set", async () => {
    vi.resetModules();
    const fresh = await import("./logger");

    expect(() => fresh.logEvent(entry)).not.toThrow();
  });

  it("gives each event to the sink, unchanged and in order", () => {
    const entries: LogEntry[] = [];
    setLogSink((received) => entries.push(received));
    const failure: LogEntry = {
      name: "payments.response",
      fields: {
        requestId: "req-2",
        durationMs: 3,
        resultKind: "error",
        status: null,
        errorName: "TypeError",
      },
    };

    logEvent(entry);
    logEvent(failure);

    expect(entries).toEqual([entry, failure]);
  });

  it("uses only the last sink that was set", () => {
    const first = vi.fn();
    const second = vi.fn();
    setLogSink(first);
    setLogSink(second);

    logEvent(entry);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledExactlyOnceWith(entry);
  });
});
