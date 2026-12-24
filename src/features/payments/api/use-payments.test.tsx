import { act, renderHook, waitFor } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { expect, test } from "vitest";
import { API_URL } from "@constants";
import { server } from "@mocks/node";
import { setupMockServer } from "@test-utils/mock-server";
import { createQueryWrapper } from "@test-utils/query-wrapper";
import { usePayments } from "./use-payments";

setupMockServer();

function renderUsePayments(initialPage: number) {
  return renderHook(
    (page: number) => usePayments({ search: "", currency: "", page }),
    {
      wrapper: createQueryWrapper(),
      initialProps: initialPage,
    },
  );
}

test("is loading, then has the payments", async () => {
  const { result } = renderUsePayments(1);

  expect(result.current.state).toEqual({ kind: "loading" });
  await waitFor(() =>
    expect(result.current.state).toMatchObject({
      kind: "success",
      page: 1,
      total: 77,
    }),
  );
});

test("loads the new page when the page changes", async () => {
  const { result, rerender } = renderUsePayments(1);
  await waitFor(() => expect(result.current.state).toMatchObject({ page: 1 }));

  rerender(2);

  await waitFor(() =>
    expect(result.current.state).toMatchObject({ kind: "success", page: 2 }),
  );
});

test("cancels the request of the old page when the page changes", async () => {
  const signals: AbortSignal[] = [];
  server.use(
    http.get(`*${API_URL}`, async ({ request }) => {
      signals.push(request.signal);
      if (signals.length === 1) await delay(300);
    }),
  );
  const { result, rerender } = renderUsePayments(1);
  await waitFor(() => expect(signals).toHaveLength(1));

  rerender(2);

  await waitFor(() =>
    expect(result.current.state).toMatchObject({ kind: "success", page: 2 }),
  );
  expect(signals.map(({ aborted }) => aborted)).toEqual([true, false]);
});

test("gives the HTTP status of a failed request", async () => {
  server.use(
    http.get(`*${API_URL}`, () => new HttpResponse(null, { status: 500 })),
  );
  const { result } = renderUsePayments(1);

  await waitFor(() =>
    expect(result.current.state).toEqual({ kind: "error", status: 500 }),
  );
});

test.each([
  ["no response arrives", () => HttpResponse.error()],
  ["the body has the wrong shape", () => HttpResponse.json({})],
])("gives an error with no status when %s", async (_name, respond) => {
  server.use(http.get(`*${API_URL}`, respond));
  const { result } = renderUsePayments(1);

  await waitFor(() =>
    expect(result.current.state).toEqual({ kind: "error", status: null }),
  );
});

test("loads again after an error on refetch", async () => {
  server.use(
    http.get(`*${API_URL}`, () => HttpResponse.error(), { once: true }),
  );
  const { result } = renderUsePayments(1);
  await waitFor(() =>
    expect(result.current.state).toMatchObject({ kind: "error" }),
  );

  await act(() => result.current.refetch());

  await waitFor(() =>
    expect(result.current.state).toMatchObject({ kind: "success", page: 1 }),
  );
});
