import { http, HttpResponse } from "msw";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from "vitest";
import { API_URL } from "@constants";
import { server } from "@mocks/node";
import { type LogEntry, setLogSink } from "@observability/logger";
import { fetchPayments } from "./payments-client";

let entries: LogEntry[] = [];

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
beforeEach(() => {
  entries = [];
  setLogSink((entry) => entries.push(entry));
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("fetchPayments", () => {
  test("sends page=1 and pageSize=5, and returns 5 payments, the total and the page", async () => {
    let url = "";
    server.events.on("request:start", ({ request }) => {
      url = request.url;
    });

    const result = await fetchPayments(1);

    server.events.removeAllListeners();
    expect(new URL(url).search).toBe("?page=1&pageSize=5");
    expect(result).toMatchObject({ kind: "ok", total: 77, page: 1 });
    expect(result.payments).toHaveLength(5);
  });

  test.each([401, 500])("throws for the status %d", async (status) => {
    server.use(
      http.get(`*${API_URL}`, () => new HttpResponse(null, { status })),
    );

    await expect(fetchPayments(1)).rejects.toMatchObject({
      name: "PaymentsError",
      status,
    });
    expect(entries.at(-1)).toMatchObject({
      name: "payments.response",
      fields: { resultKind: "error", status, errorName: "HttpError" },
    });
  });

  test("throws with no status for a network error", async () => {
    server.use(http.get(`*${API_URL}`, () => HttpResponse.error()));

    await expect(fetchPayments(1)).rejects.toMatchObject({
      name: "PaymentsError",
      status: null,
    });
    expect(entries.at(-1)).toMatchObject({
      name: "payments.response",
      fields: { resultKind: "error", status: null, errorName: "TypeError" },
    });
  });

  test("throws with the HTTP status when the body is not JSON", async () => {
    server.use(http.get(`*${API_URL}`, () => HttpResponse.text("<html>")));

    await expect(fetchPayments(1)).rejects.toMatchObject({
      name: "PaymentsError",
      status: 200,
    });
    expect(entries.at(-1)).toMatchObject({
      name: "payments.response",
      fields: { resultKind: "error", status: 200, errorName: "SyntaxError" },
    });
  });
});

describe("telemetry", () => {
  test("logs payments.request and payments.response with the same requestId", async () => {
    await fetchPayments(1);

    expect(entries).toMatchObject([
      { name: "payments.request", fields: { page: 1, pageSize: 5 } },
      {
        name: "payments.response",
        fields: { status: 200, resultKind: "ok", rowCount: 5 },
      },
    ]);
    expect(entries[0].fields.requestId).toBe(entries[1].fields.requestId);
    expect(entries[0].fields.requestId).not.toBe("");
  });

  test("logs no customer name or address", async () => {
    await fetchPayments(1);

    const log = JSON.stringify(entries);
    expect(entries).toHaveLength(2);
    expect(log).not.toContain("Alice");
    expect(log).not.toContain("Green St");
  });
});
