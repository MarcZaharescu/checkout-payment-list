import { http, HttpResponse } from "msw";
import { describe, expect, test } from "vitest";
import { API_URL } from "@constants";
import { server } from "@mocks/node";
import { NO_FILTERS } from "@features/payments/utils/filters";
import { captureLogsPerTest, requestIdOf } from "@test-utils/capture-logs";
import { setupMockServer } from "@test-utils/mock-server";
import { fetchPayments } from "./payments-client";

setupMockServer();
const entries = captureLogsPerTest();
const { signal } = new AbortController();

describe("fetchPayments", () => {
  test("sends page=1 and pageSize=5, and returns 5 payments, the total and the page", async () => {
    let url = "";
    server.events.on("request:start", ({ request }) => {
      url = request.url;
    });

    const result = await fetchPayments(NO_FILTERS, signal);

    expect(new URL(url).search).toBe("?page=1&pageSize=5");
    expect(result).toMatchObject({ total: 77, page: 1 });
    expect(result).toHaveProperty("payments.length", 5);
  });

  test.each([401, 500])("throws for the status %d", async (status) => {
    server.use(
      http.get(`*${API_URL}`, () => new HttpResponse(null, { status })),
    );

    await expect(fetchPayments(NO_FILTERS, signal)).rejects.toMatchObject({
      name: "PaymentsError",
      status,
    });
    expect(entries.at(-1)).toMatchObject({
      name: "payments.response",
      fields: { resultKind: "error", status, errorName: "HttpError" },
    });
  });

  test("throws for a 404, and logs it as notFound", async () => {
    await expect(
      fetchPayments({ search: "pay_404", currency: "", page: 1 }, signal),
    ).rejects.toMatchObject({ name: "PaymentsError", status: 404 });
    expect(entries.at(-1)).toMatchObject({
      name: "payments.response",
      fields: { resultKind: "notFound", status: 404 },
    });
  });

  test("throws with no status for a network error", async () => {
    server.use(http.get(`*${API_URL}`, () => HttpResponse.error()));

    await expect(fetchPayments(NO_FILTERS, signal)).rejects.toMatchObject({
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

    await expect(fetchPayments(NO_FILTERS, signal)).rejects.toMatchObject({
      name: "PaymentsError",
      status: 200,
    });
    expect(entries.at(-1)).toMatchObject({
      name: "payments.response",
      fields: { resultKind: "error", status: 200, errorName: "SyntaxError" },
    });
  });

  test("throws an AbortError when the request is cancelled, and does not log an error", async () => {
    const controller = new AbortController();
    const request = fetchPayments(NO_FILTERS, controller.signal);

    controller.abort();

    await expect(request).rejects.toMatchObject({ name: "AbortError" });
    expect(entries.map(({ name }) => name)).toEqual(["payments.request"]);
  });
});

describe("telemetry", () => {
  test("logs payments.request and payments.response with the same requestId", async () => {
    await fetchPayments({ ...NO_FILTERS, currency: "USD" }, signal);

    expect(entries).toMatchObject([
      {
        name: "payments.request",
        fields: { hasSearch: false, currency: "USD", page: 1, pageSize: 5 },
      },
      {
        name: "payments.response",
        fields: { status: 200, resultKind: "success", rowCount: 5 },
      },
    ]);
    expect(requestIdOf(entries[0])).toBe(requestIdOf(entries[1]));
    expect(requestIdOf(entries[0])).toBeTruthy();
  });

  test("logs that there is a search, and no term, customer name or address", async () => {
    await fetchPayments({ search: "pay_134_1", currency: "", page: 1 }, signal);

    const log = JSON.stringify(entries);
    expect(entries).toHaveLength(2);
    expect(entries[0].fields).toMatchObject({ hasSearch: true });
    expect(log).not.toContain("pay_134_1");
    expect(log).not.toContain("Alice");
    expect(log).not.toContain("Green St");
  });
});
