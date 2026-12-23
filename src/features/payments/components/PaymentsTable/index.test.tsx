import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { I18N } from "@constants/i18n";
import type { Payment } from "@app-types/payment";
import { PaymentsTable } from ".";

const payment: Payment = {
  id: "pay_1",
  customerName: "Test Customer",
  amount: 250,
  currency: "USD",
  status: "completed",
  date: "2024-04-15T10:00:00",
};

const cellTexts = () =>
  screen.getAllByRole("cell").map((cell) => cell.textContent);

test("shows id, date, amount, customerName, currency and status, in this column order", () => {
  render(<PaymentsTable payments={[payment]} />);

  expect(
    screen.getAllByRole("columnheader").map((header) => header.textContent),
  ).toEqual([
    I18N.TABLE_HEADER_PAYMENT_ID,
    I18N.TABLE_HEADER_DATE,
    I18N.TABLE_HEADER_AMOUNT,
    I18N.TABLE_HEADER_CUSTOMER,
    I18N.TABLE_HEADER_CURRENCY,
    I18N.TABLE_HEADER_STATUS,
  ]);
  expect(cellTexts()).toEqual([
    "pay_1",
    "15/04/2024, 10:00:00",
    "250.00",
    "Test Customer",
    "USD",
    "completed",
  ]);
});

test.each(["completed", "pending", "failed", "refunded", "on_hold"])(
  'shows the status "%s" as text',
  (status) => {
    render(<PaymentsTable payments={[{ ...payment, status }]} />);

    expect(screen.getByText(status)).toBeInTheDocument();
  },
);

test("gives refunded the same colour as an unknown status, not the colour of failed", () => {
  render(
    <PaymentsTable
      payments={["refunded", "failed", "on_hold"].map((status) => ({
        ...payment,
        id: status,
        status,
      }))}
    />,
  );
  const colour = (status: string) => screen.getAllByText(status)[1].className;

  expect(colour("refunded")).toBe(colour("on_hold"));
  expect(colour("refunded")).not.toBe(colour("failed"));
});

test.each([null, undefined, ""])(
  "shows the empty-value text when customerName and currency are %j",
  (missing) => {
    render(
      <PaymentsTable
        payments={[{ ...payment, customerName: missing, currency: missing }]}
      />,
    );

    expect(cellTexts()[3]).toBe(I18N.EMPTY_CUSTOMER);
    expect(cellTexts()[4]).toBe(I18N.EMPTY_CURRENCY);
  },
);
