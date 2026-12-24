import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { I18N } from "@constants/i18n";
import { PaymentResults, type PaymentResultsProps } from ".";

const onePayment: PaymentResultsProps["state"] = {
  kind: "success",
  payments: [
    {
      id: "pay_1",
      customerName: "Test Customer",
      amount: 250,
      customerAddress: "1 Test St",
      currency: "USD",
      status: "completed",
      date: "2024-04-15T10:00:00",
      description: "Test payment",
    },
  ],
  total: 1,
  page: 1,
  pageSize: 5,
};

function renderResults(
  state: PaymentResultsProps["state"],
  isShowingOldRows = false,
) {
  render(
    <PaymentResults
      state={state}
      page={1}
      isShowingOldRows={isShowingOldRows}
      onPageChange={vi.fn()}
    />,
  );
}

const region = () => screen.getByRole("region", { name: I18N.PAGE_TITLE });

test("is busy and has no table while it loads", () => {
  renderResults({ kind: "loading" });

  expect(region()).toHaveAttribute("aria-busy", "true");
  expect(screen.queryByRole("table")).not.toBeInTheDocument();
});

test.each([false, true])(
  "shows the table and the pagination, with isShowingOldRows=%s as aria-busy",
  (isShowingOldRows) => {
    renderResults(onePayment, isShowingOldRows);

    expect(region()).toHaveAttribute("aria-busy", String(isShowingOldRows));
    expect(screen.getByRole("cell", { name: "pay_1" })).toBeInTheDocument();
    expect(screen.getByText(`${I18N.PAGE_LABEL} 1`)).toBeInTheDocument();
  },
);

test("shows only the message when there are no payments", () => {
  renderResults({ ...onePayment, payments: [], total: 0 });

  expect(screen.getByRole("status")).toHaveTextContent(I18N.NO_PAYMENTS_FOUND);
  expect(screen.queryByRole("region")).not.toBeInTheDocument();
});

test("shows only the alert for an error", () => {
  renderResults({ kind: "error", status: 500 });

  expect(screen.getByRole("alert")).toHaveTextContent(
    I18N.INTERNAL_SERVER_ERROR,
  );
  expect(screen.queryByRole("region")).not.toBeInTheDocument();
});
