import "@testing-library/jest-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { delay, http } from "msw";
import { afterAll, afterEach, beforeAll, expect, test } from "vitest";
import { API_URL } from "@constants";
import { I18N } from "@constants/i18n";
import { server } from "@mocks/node";
import { PaymentsPage } from "./PaymentsPage";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <PaymentsPage />
    </QueryClientProvider>,
  );
}

test("has aria-busy=true and no table while it loads, then aria-busy=false and 5 payments", async () => {
  server.use(
    http.get(`*${API_URL}`, async () => {
      await delay(100);
    }),
  );
  renderPage();

  const region = screen.getByRole("region", { name: I18N.PAGE_TITLE });
  expect(region).toHaveAttribute("aria-busy", "true");
  expect(screen.queryByRole("table")).not.toBeInTheDocument();

  await waitFor(() => expect(region).toHaveAttribute("aria-busy", "false"));
  expect(screen.getAllByRole("row")).toHaveLength(6);
  expect(screen.getByRole("cell", { name: "pay_134_1" })).toBeInTheDocument();
});
