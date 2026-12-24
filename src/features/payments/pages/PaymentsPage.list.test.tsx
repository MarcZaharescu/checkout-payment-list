import { screen, waitFor } from "@testing-library/react";
import { delay, http } from "msw";
import { expect, test } from "vitest";
import { API_URL } from "@constants";
import { I18N } from "@constants/i18n";
import { server } from "@mocks/node";
import { setupMockServer } from "@test-utils/mock-server";
import { openPage } from "@test-utils/payments-page";

setupMockServer();

test("has its title as a level 2 heading", () => {
  openPage();

  expect(
    screen.getByRole("heading", { level: 2, name: I18N.PAGE_TITLE }),
  ).toBeInTheDocument();
});

test("has aria-busy=true and no table while it loads, then aria-busy=false and 5 payments", async () => {
  server.use(
    http.get(`*${API_URL}`, async () => {
      await delay(100);
    }),
  );
  openPage();

  const region = screen.getByRole("region", { name: I18N.PAGE_TITLE });
  expect(region).toHaveAttribute("aria-busy", "true");
  expect(screen.queryByRole("table")).not.toBeInTheDocument();

  await waitFor(() => expect(region).toHaveAttribute("aria-busy", "false"));
  expect(screen.getAllByRole("row")).toHaveLength(6);
  expect(screen.getByRole("cell", { name: "pay_134_1" })).toBeInTheDocument();
});
