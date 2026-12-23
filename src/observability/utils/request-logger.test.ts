import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { type LogEntry, setLogSink } from "@observability/logger";
import { createRequestLogger } from "./request-logger";

let entries: LogEntry[] = [];

beforeEach(() => {
  entries = [];
  setLogSink((entry) => entries.push(entry));
});
afterEach(() => {
  setLogSink(() => {});
  vi.restoreAllMocks();
});

test("logs nothing when it is created", () => {
  createRequestLogger();

  expect(entries).toEqual([]);
});

test("logs a request and its success with one ID and the duration", () => {
  const now = vi.spyOn(performance, "now").mockReturnValue(1000);
  const { logRequest, logSuccess } = createRequestLogger();

  logRequest(2, 5);
  now.mockReturnValue(1250.4);
  logSuccess(200, 5);

  const { requestId } = entries[0].fields;
  expect(requestId).not.toBe("");
  expect(entries).toEqual([
    { name: "payments.request", fields: { requestId, page: 2, pageSize: 5 } },
    {
      name: "payments.response",
      fields: {
        requestId,
        durationMs: 250,
        resultKind: "ok",
        status: 200,
        rowCount: 5,
      },
    },
  ]);
});

test.each([500, null])("logs an error with the status %s", (status) => {
  createRequestLogger().logError(status, "SomeError");

  expect(entries).toMatchObject([
    {
      name: "payments.response",
      fields: { resultKind: "error", status, errorName: "SomeError" },
    },
  ]);
});

test("gives each request its own ID and start time", () => {
  const now = vi.spyOn(performance, "now").mockReturnValue(0);
  const first = createRequestLogger();
  now.mockReturnValue(100);
  const second = createRequestLogger();

  now.mockReturnValue(300);
  first.logSuccess(200, 5);
  second.logSuccess(200, 5);

  expect(entries).toMatchObject([
    { fields: { durationMs: 300 } },
    { fields: { durationMs: 200 } },
  ]);
  expect(entries[0].fields.requestId).not.toBe(entries[1].fields.requestId);
});
