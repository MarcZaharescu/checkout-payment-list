import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { type LogEntry, setLogSink } from "@observability/logger";
import { createRequestLogger } from "./request-logger";

let entries: LogEntry[] = [];
const requestIdOf = (entry: LogEntry) =>
  "requestId" in entry.fields ? entry.fields.requestId : undefined;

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

  logRequest({ hasSearch: true, currency: "USD", page: 2, pageSize: 5 });
  now.mockReturnValue(1250.4);
  logSuccess(200, 5);

  const requestId = requestIdOf(entries[0]);
  expect(requestId).toBeTruthy();
  expect(entries).toEqual([
    {
      name: "payments.request",
      fields: {
        requestId,
        hasSearch: true,
        currency: "USD",
        page: 2,
        pageSize: 5,
      },
    },
    {
      name: "payments.response",
      fields: {
        requestId,
        durationMs: 250,
        resultKind: "success",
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

test("logs a search with no match as notFound, not as an error", () => {
  createRequestLogger().logNotFound();

  expect(entries).toMatchObject([
    {
      name: "payments.response",
      fields: { resultKind: "notFound", status: 404 },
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
  expect(requestIdOf(entries[0])).not.toBe(requestIdOf(entries[1]));
});

test("does not log a field that is not part of the request event", () => {
  const request = {
    hasSearch: true,
    currency: "USD",
    page: 1,
    pageSize: 5,
    search: "pay_1",
  };

  createRequestLogger().logRequest(request);

  expect(JSON.stringify(entries)).not.toContain("pay_1");
});
