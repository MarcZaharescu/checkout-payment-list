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

const FIRST_PAGE = { search: "", page: 1 };
let entries: LogEntry[] = [];
const requestId = (entry: LogEntry) =>
  "requestId" in entry.fields ? entry.fields.requestId : undefined;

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

    const result = await fetchPayments(FIRST_PAGE);

    server.events.removeAllListeners();
    expect(new URL(url).search).toBe("?page=1&pageSize=5");
    expect(result).toMatchObject({ kind: "ok", total: 77, page: 1 });
    expect(result).toHaveProperty("payments.length", 5);
  });

  test("returns notFound for a 404, and logs it as an answer with 0 rows", async () => {
    const result = await fetchPayments({ search: "pay_404", page: 1 });

    expect(result).toEqual({ kind: "notFound" });
    expect(entries.at(-1)).toMatchObject({
      name: "payments.response",
      fields: { resultKind: "ok", status: 404, rowCount: 0 },
    });
  });

  test.each([401, 500])("throws for the status %d", async (status) => {
    server.use(
      http.get(`*${API_URL}`, () => new HttpResponse(null, { status })),
    );

    await expect(fetchPayments(FIRST_PAGE)).rejects.toMatchObject({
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

    await expect(fetchPayments(FIRST_PAGE)).rejects.toMatchObject({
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

    await expect(fetchPayments(FIRST_PAGE)).rejects.toMatchObject({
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
    await fetchPayments(FIRST_PAGE);

    expect(entries).toMatchObject([
      {
        name: "payments.request",
        fields: { hasSearch: false, page: 1, pageSize: 5 },
      },
      {
        name: "payments.response",
        fields: { status: 200, resultKind: "ok", rowCount: 5 },
      },
    ]);
    expect(requestId(entries[0])).toBe(requestId(entries[1]));
    expect(requestId(entries[0])).toBeTruthy();
  });

  test("logs that there is a search, and no term, customer name or address", async () => {
    await fetchPayments({ search: "pay_134_1", page: 1 });

    const log = JSON.stringify(entries);
    expect(entries).toHaveLength(2);
    expect(entries[0].fields).toMatchObject({ hasSearch: true });
    expect(log).not.toContain("pay_134_1");
    expect(log).not.toContain("Alice");
    expect(log).not.toContain("Green St");
  });
});
