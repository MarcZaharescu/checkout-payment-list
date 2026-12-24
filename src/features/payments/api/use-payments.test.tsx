import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import type { ReactNode } from "react";
import { afterAll, afterEach, beforeAll, expect, test } from "vitest";
import { API_URL } from "@constants";
import { server } from "@mocks/node";
import { usePayments } from "./use-payments";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderUsePayments(initialPage: number) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(
    (page: number) => usePayments({ search: "", currency: "", page }),
    {
      wrapper,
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
