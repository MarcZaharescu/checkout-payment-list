import * as Sentry from "@sentry/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { logEvent, setLogSink } from "./logger";
import { startSentry } from "./sentry-sink";

const DSN = "https://key@o1.ingest.de.sentry.io/1";
const CUSTOMER = {
  customerName: "Jane Customer",
  customerAddress: "1 Secret Street",
  description: "Private purchase",
};

type Item = [{ type: string }, Record<string, unknown>];
let items: Item[] = [];

const transport = () => ({
  send: async (envelope: unknown) => {
    items.push(...(envelope as [unknown, Item[]])[1]);
    return {};
  },
  flush: async () => true,
});

async function sent(type?: string) {
  await Sentry.flush();
  return items
    .filter(([header]) => !type || header.type === type)
    .map(([, payload]) => payload);
}

function start() {
  const sentry = startSentry({ dsn: DSN, release: "abc123", transport });
  if (!sentry) throw new Error("Sentry did not start");
  setLogSink(sentry.sink);
  return sentry;
}

const response = { requestId: "req-1", durationMs: 12 };
const serverError = {
  ...response,
  resultKind: "error",
  status: 500,
  errorName: "HttpError",
} as const;

beforeEach(() => {
  items = [];
});

afterEach(async () => {
  setLogSink(() => {});
  await Sentry.close();
  Sentry.getIsolationScope().clearBreadcrumbs();
  Sentry.getCurrentScope().setClient(undefined);
  window.history.replaceState(null, "", "/");
  vi.unstubAllGlobals();
});

describe("without a DSN", () => {
  it.each([undefined, ""])("does not start for %j", async (dsn) => {
    expect(startSentry({ dsn, release: "abc123", transport })).toBeNull();
    expect(Sentry.getClient()).toBeUndefined();
    expect(await sent()).toEqual([]);
  });
});

describe("log events", () => {
  it("sends one error with the request id for a 500", async () => {
    start();
    logEvent({
      name: "payments.response",
      fields: serverError,
    });

    const errors = await sent("event");
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({
      release: "abc123",
      tags: { requestId: "req-1", status: 500 },
      contexts: { payments: { status: 500 } },
    });
  });

  it("sends one error with the request id for a network failure", async () => {
    start();
    logEvent({
      name: "payments.response",
      fields: {
        requestId: "req-2",
        durationMs: 3,
        resultKind: "error",
        status: null,
        errorName: "TypeError",
      },
    });

    const errors = await sent("event");
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({
      tags: { requestId: "req-2", status: "none" },
      contexts: { payments: { errorName: "TypeError" } },
    });
  });

  it("sends no error for a 200, and shows it as a breadcrumb of the next error", async () => {
    start();
    logEvent({
      name: "payments.response",
      fields: { ...response, status: 200, resultKind: "success", rowCount: 5 },
    });
    expect(await sent("event")).toEqual([]);

    Sentry.captureException(new Error("later"));
    const [error] = await sent("event");
    expect(error.breadcrumbs).toContainEqual(
      expect.objectContaining({
        category: "payments.response",
        data: expect.objectContaining({ status: 200 }),
      }),
    );
  });
});

describe("a search with no match", () => {
  it("goes to Sentry Logs with its status and request id, and is not an error", async () => {
    window.history.replaceState(null, "", "/?search=pay_404");
    start();
    logEvent({
      name: "payments.response",
      fields: { ...response, resultKind: "notFound", status: 404 },
    });

    expect(await sent("event")).toEqual([]);
    const logs = await sent("log");
    expect(logs).toMatchObject([
      {
        items: [
          {
            level: "info",
            body: "Payment not found",
            attributes: {
              requestId: { value: "req-1" },
              status: { value: 404 },
            },
          },
        ],
      },
    ]);
    expect(JSON.stringify(logs)).not.toContain("pay_404");
  });
});

describe("private data", () => {
  it("removes the search term from the page URL, request URLs, breadcrumbs, spans and messages", async () => {
    window.history.replaceState(null, "", "/?search=pay_134_1&page=2");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}")),
    );
    start();

    window.history.pushState(null, "", "/?page=3&search=pay_134_1");
    await Sentry.startSpan({ name: "GET /?search=pay_134_1" }, async () => {
      await fetch("/api/payments?search=pay_134_1&page=1");
      Sentry.captureException(
        new Error("Failed: /api/payments?search=pay_134_1"),
      );
    });

    const all = await sent();
    const types = new Set(items.map(([header]) => header.type));
    expect(types).toContain("event");
    expect(types).toContain("span");
    expect(JSON.stringify(all)).toContain("/api/payments");
    expect(JSON.stringify(all)).toContain("page=2");
    expect(JSON.stringify(all)).not.toContain("pay_134_1");
  });

  it("sends no customer data from a response body or the console", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json(CUSTOMER, { status: 500 })),
    );
    start();

    const body = await (await fetch("/api/payments?page=1")).json();
    console.log("response", body);
    logEvent({
      name: "payments.response",
      fields: serverError,
    });

    const text = JSON.stringify(await sent());
    expect(text).toContain("payments.response");
    for (const value of Object.values(CUSTOMER)) {
      expect(text).not.toContain(value);
    }
  });

  it("does not record the session or infer the user's IP address", async () => {
    start();
    Sentry.captureException(new Error("any"));

    const [error] = await sent("event");
    expect(Sentry.getClient()?.getIntegrationByName("Replay")).toBeUndefined();
    expect(error.user).toBeUndefined();
    expect(JSON.stringify(error)).not.toContain('"infer_ip":"auto"');
  });
});
